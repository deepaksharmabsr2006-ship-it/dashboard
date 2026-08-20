/**
 * Three.js 3D WebGL Sales Earth & Flight Arcs Visualizer
 * Renders glowing interactive Earth with sales nodes, pulsing rings, and animated transaction arcs.
 */

export class GlobeVisualizer {
  constructor(containerId, options = {}) {
    this.container = document.getElementById(containerId);
    if (!this.container) {
      console.warn(`[GlobeVisualizer] Container #${containerId} not found.`);
      return;
    }

    this.options = Object.assign({
      autoRotate: true,
      rotationSpeed: 0.003,
      onRegionSelect: null
    }, options);

    this.regions = [
      { name: 'San Francisco (HQ)', code: 'NA', lat: 37.7749, lng: -122.4194, color: 0x3b82f6, rev: '$4.85M', growth: '+28.4%' },
      { name: 'New York (Hub)', code: 'NA', lat: 40.7128, lng: -74.0060, color: 0x60a5fa, rev: '$3.20M', growth: '+24.1%' },
      { name: 'London (EMEA)', code: 'EMEA', lat: 51.5074, lng: -0.1278, color: 0xf97316, rev: '$3.42M', growth: '+22.1%' },
      { name: 'Frankfurt (EMEA)', code: 'EMEA', lat: 50.1109, lng: 8.6821, color: 0xfb923c, rev: '$2.15M', growth: '+19.5%' },
      { name: 'Singapore (APAC)', code: 'APAC', lat: 1.3521, lng: 103.8198, color: 0x10b981, rev: '$2.79M', growth: '+34.6%' },
      { name: 'Tokyo (APAC)', code: 'APAC', lat: 35.6762, lng: 139.6503, color: 0x06b6d4, rev: '$2.05M', growth: '+31.0%' },
      { name: 'São Paulo (LATAM)', code: 'LATAM', lat: -23.5505, lng: -46.6333, color: 0xef4444, rev: '$1.48M', growth: '+19.8%' }
    ];

    this.arcsData = [
      { from: 0, to: 2, color: 0x3b82f6 }, // SF -> London
      { from: 0, to: 4, color: 0x10b981 }, // SF -> Singapore
      { from: 1, to: 6, color: 0xf97316 }, // NY -> Sao Paulo
      { from: 2, to: 4, color: 0x06b6d4 }, // London -> Singapore
      { from: 4, to: 5, color: 0x10b981 }, // Singapore -> Tokyo
      { from: 2, to: 3, color: 0xfb923c }  // London -> Frankfurt
    ];

    this.isDragging = false;
    this.previousMousePosition = { x: 0, y: 0 };
    this.init();
  }

  init() {
    const width = this.container.clientWidth || 400;
    const height = this.container.clientHeight || 360;

    // 1. Scene & Camera
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    this.camera.position.z = 240;

    // 2. Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.container.appendChild(this.renderer.domElement);

    // 3. Lighting
    const ambientLight = new THREE.AmbientLight(0x94a3b8, 1.2);
    this.scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0x38bdf8, 2.0);
    dirLight.position.set(100, 100, 150);
    this.scene.add(dirLight);

    const blueRimLight = new THREE.PointLight(0x3b82f6, 3.5, 300);
    blueRimLight.position.set(-120, -80, 100);
    this.scene.add(blueRimLight);

    // 4. Globe Core Group
    this.globeGroup = new THREE.Group();
    this.scene.add(this.globeGroup);

    this.buildEarthSphere();
    this.buildAtmosphereGlow();
    this.buildStarField();
    this.buildRegionalMarkers();
    this.buildTransactionArcs();

    // 5. Setup Event Listeners
    this.setupInteractions();

    // 6. Animation Loop
    this.clock = new THREE.Clock();
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  latLngToVector3(lat, lng, radius) {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lng + 180) * (Math.PI / 180);
    const x = -(radius * Math.sin(phi) * Math.cos(theta));
    const z = radius * Math.sin(phi) * Math.sin(theta);
    const y = radius * Math.cos(phi);
    return new THREE.Vector3(x, y, z);
  }

  buildEarthSphere() {
    const radius = 70;
    const geometry = new THREE.SphereGeometry(radius, 64, 64);

    // Generate procedural grid + continents texture
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Deep slate-navy base
    ctx.fillStyle = '#0B132B';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Lat-Long Grid lines
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    // Hex / Dot Tech Continent Matrix
    ctx.fillStyle = '#1E3A8A';
    for (let x = 0; x < canvas.width; x += 12) {
      for (let y = 0; y < canvas.height; y += 12) {
        // Approximate continents with procedural density
        const latNorm = (y / canvas.height) * 180 - 90;
        const lngNorm = (x / canvas.width) * 360 - 180;
        const isLand = (
          (lngNorm > -130 && lngNorm < -60 && latNorm > 15 && latNorm < 65) || // North America
          (lngNorm > -80 && lngNorm < -35 && latNorm > -55 && latNorm < 12) || // South America
          (lngNorm > -10 && lngNorm < 45 && latNorm > 35 && latNorm < 65) ||   // Europe
          (lngNorm > -15 && lngNorm < 50 && latNorm > -35 && latNorm < 35) ||  // Africa
          (lngNorm > 45 && lngNorm < 145 && latNorm > 5 && latNorm < 70) ||   // Asia
          (lngNorm > 110 && lngNorm < 155 && latNorm > -40 && latNorm < -10)   // Australia
        );

        if (isLand) {
          ctx.fillStyle = '#2563EB';
          ctx.fillRect(x, y, 4, 4);
          ctx.fillStyle = '#60A5FA';
          ctx.fillRect(x + 1, y + 1, 2, 2);
        }
      }
    }

    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.MeshPhongMaterial({
      map: texture,
      shininess: 40,
      specular: 0x1e293b,
      wireframe: false
    });

    this.earthMesh = new THREE.Mesh(geometry, material);
    this.globeGroup.add(this.earthMesh);
  }

  buildAtmosphereGlow() {
    const atmosphereGeom = new THREE.SphereGeometry(76, 32, 32);
    const atmosphereMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.12,
      side: THREE.BackSide
    });
    const atmosphereMesh = new THREE.Mesh(atmosphereGeom, atmosphereMat);
    this.scene.add(atmosphereMesh);
  }

  buildStarField() {
    const count = 300;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 600;
      positions[i + 1] = (Math.random() - 0.5) * 600;
      positions[i + 2] = (Math.random() - 0.5) * 600;

      colors[i] = 0.4 + Math.random() * 0.4;
      colors[i + 1] = 0.6 + Math.random() * 0.4;
      colors[i + 2] = 1.0;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 1.5,
      vertexColors: true,
      transparent: true,
      opacity: 0.6
    });

    const starField = new THREE.Points(geometry, material);
    this.scene.add(starField);
  }

  buildRegionalMarkers() {
    this.pulseRings = [];

    this.regions.forEach(region => {
      const pos = this.latLngToVector3(region.lat, region.lng, 71);

      // Core Marker Sphere
      const markerGeom = new THREE.SphereGeometry(1.4, 16, 16);
      const markerMat = new THREE.MeshBasicMaterial({ color: region.color });
      const marker = new THREE.Mesh(markerGeom, markerMat);
      marker.position.copy(pos);
      marker.userData = region;
      this.globeGroup.add(marker);

      // Pulsing Ring
      const ringGeom = new THREE.RingGeometry(1.6, 2.6, 32);
      const ringMat = new THREE.MeshBasicMaterial({
        color: region.color,
        transparent: true,
        opacity: 0.8,
        side: THREE.DoubleSide
      });
      const ring = new THREE.Mesh(ringGeom, ringMat);
      ring.position.copy(pos);
      ring.lookAt(new THREE.Vector3(0, 0, 0));
      this.globeGroup.add(ring);

      this.pulseRings.push({ mesh: ring, baseScale: 1.0, maxScale: 3.2, speed: 0.03 + Math.random() * 0.02 });
    });
  }

  buildTransactionArcs() {
    this.arcBeacons = [];

    this.arcsData.forEach(arc => {
      const start = this.regions[arc.from];
      const end = this.regions[arc.to];
      if (!start || !end) return;

      const vStart = this.latLngToVector3(start.lat, start.lng, 71);
      const vEnd = this.latLngToVector3(end.lat, end.lng, 71);

      // Calculate midpoint elevated into 3D space
      const distance = vStart.distanceTo(vEnd);
      const vMid = vStart.clone().add(vEnd).multiplyScalar(0.5);
      const midHeight = 71 + distance * 0.35;
      vMid.normalize().multiplyScalar(midHeight);

      // Quadratic Bezier Curve
      const curve = new THREE.QuadraticBezierCurve3(vStart, vMid, vEnd);
      const points = curve.getPoints(50);
      const geometry = new THREE.BufferGeometry().setFromPoints(points);

      const material = new THREE.LineBasicMaterial({
        color: arc.color,
        transparent: true,
        opacity: 0.45,
        linewidth: 1.5
      });

      const arcLine = new THREE.Line(geometry, material);
      this.globeGroup.add(arcLine);

      // Animated glowing pulse beacon
      const beaconGeom = new THREE.SphereGeometry(1.0, 12, 12);
      const beaconMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const beacon = new THREE.Mesh(beaconGeom, beaconMat);
      this.globeGroup.add(beacon);

      this.arcBeacons.push({
        curve: curve,
        mesh: beacon,
        progress: Math.random(),
        speed: 0.005 + Math.random() * 0.004
      });
    });
  }

  setupInteractions() {
    // Mouse drag rotation
    const dom = this.renderer.domElement;

    dom.addEventListener('mousedown', (e) => {
      this.isDragging = true;
      this.previousMousePosition = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('mousemove', (e) => {
      if (!this.isDragging) return;
      const deltaX = e.clientX - this.previousMousePosition.x;
      const deltaY = e.clientY - this.previousMousePosition.y;

      this.globeGroup.rotation.y += deltaX * 0.005;
      this.globeGroup.rotation.x += deltaY * 0.005;

      // Clamp X rotation
      this.globeGroup.rotation.x = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, this.globeGroup.rotation.x));

      this.previousMousePosition = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('mouseup', () => {
      this.isDragging = false;
    });

    // Resize handling
    window.addEventListener('resize', () => {
      if (!this.container) return;
      const w = this.container.clientWidth;
      const h = this.container.clientHeight;
      if (w > 0 && h > 0) {
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(w, h);
      }
    });
  }

  animate() {
    requestAnimationFrame(this.animate);

    // Auto rotation
    if (this.options.autoRotate && !this.isDragging) {
      this.globeGroup.rotation.y += this.options.rotationSpeed;
    }

    // Animate pulsing rings
    this.pulseRings.forEach(ringObj => {
      ringObj.mesh.scale.x += ringObj.speed;
      ringObj.mesh.scale.y += ringObj.speed;
      const currentScale = ringObj.mesh.scale.x;
      
      const fadeProgress = (currentScale - ringObj.baseScale) / (ringObj.maxScale - ringObj.baseScale);
      ringObj.mesh.material.opacity = Math.max(0, 0.9 * (1 - fadeProgress));

      if (currentScale >= ringObj.maxScale) {
        ringObj.mesh.scale.set(ringObj.baseScale, ringObj.baseScale, 1);
        ringObj.mesh.material.opacity = 0.8;
      }
    });

    // Animate travelling deal beacons
    this.arcBeacons.forEach(beaconObj => {
      beaconObj.progress += beaconObj.speed;
      if (beaconObj.progress > 1) beaconObj.progress = 0;
      const point = beaconObj.curve.getPoint(beaconObj.progress);
      beaconObj.mesh.position.copy(point);
    });

    this.renderer.render(this.scene, this.camera);
  }
}
