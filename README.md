# AURA // Executive 3D Sales & Revenue Analytics Dashboard

A modern, high-performance Sales & Revenue Analytics Dashboard featuring Three.js 3D WebGL Earth visualizations, multi-series financial forecasting, customer acquisition unit economics, floating sales agent leaderboards, dynamic date-range calendar filters, and live integration with Supabase.

---

## 🚀 Live Demo & Key Metrics

- **Gross Sales Realized**: **$2.14M** across **2,831 verified orders**
- **Net Realized Revenue**: **$2.07M** (After $74.4k discounts)
- **Average Order Value (AOV)**: **$756.98** (+18.4% growth)
- **Top Sales Agent**: **Faizan** ($527.0k • 717 deals • #1 President's Club)
- **Global Footprint**: India Core, UK, UAE, Mauritius, Kenya, USA, Netherlands, Germany, South Korea

---

## 🛠️ Tech Stack

- **Frontend**: HTML5, Modern Vanilla JS, Tailwind CSS CDN
- **Visual Analytics**: Chart.js 4.4
- **3D Graphics**: Three.js WebGL with animated bezier flight arcs
- **Database & Sync**: Supabase PostgreSQL JS SDK v2
- **Calendar Engine**: Flatpickr with custom dark theme presets
- **Icons & Typography**: Lucide Icons, Google Fonts (*Plus Jakarta Sans*, *JetBrains Mono*)

---

## 📁 Repository Structure

```
├── index.html              # Main dashboard application
├── vercel.json             # Vercel deployment configuration
├── package.json            # Project manifest
├── SUPABASE_SETUP.md       # Supabase schema & integration guide
├── supabase_schema.sql     # PostgreSQL database schema & seed data
├── serve.py                # Local Python web server
├── css/
│   └── style.css           # Glassmorphism & executive palette styles
└── js/
    ├── dashboard.bundle.js # Unified production dashboard engine
    └── realData.js         # Pre-indexed Supabase dataset module
```

---

## 🌐 Quick Deployment Guide

### Deploying to Vercel (1-Click)
1. Push this repository to your **GitHub** account.
2. Go to [Vercel Dashboard](https://vercel.com/dashboard) and click **"Add New..."** > **"Project"**.
3. Select this GitHub repository and click **"Deploy"**.
4. Your dashboard is instantly live with a global HTTPS URL!

---

## 📄 License
MIT License
