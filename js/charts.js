/**
 * Analytical Chart Engine for Sales Analytics Dashboard
 * Configures and renders Chart.js instances with custom glowing tooltips, gradients, and typography.
 */

export class ChartManager {
  constructor() {
    this.charts = {};
    this.setupDefaults();
  }

  setupDefaults() {
    if (typeof Chart === 'undefined') return;

    Chart.defaults.color = '#94A3B8';
    Chart.defaults.font.family = "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif";
    Chart.defaults.font.size = 12;
    Chart.defaults.plugins.tooltip.backgroundColor = 'rgba(11, 19, 43, 0.95)';
    Chart.defaults.plugins.tooltip.titleColor = '#F8FAFC';
    Chart.defaults.plugins.tooltip.bodyColor = '#CBD5E1';
    Chart.defaults.plugins.tooltip.borderColor = '#334155';
    Chart.defaults.plugins.tooltip.borderWidth = 1;
    Chart.defaults.plugins.tooltip.padding = 12;
    Chart.defaults.plugins.tooltip.cornerRadius = 8;
    Chart.defaults.plugins.tooltip.displayColors = true;
    Chart.defaults.plugins.legend.labels.boxWidth = 12;
    Chart.defaults.plugins.legend.labels.color = '#94A3B8';
  }

  // 1. Revenue Trends & Forecasting Chart
  renderRevenueTrends(canvasId, timelineData) {
    const ctx = document.getElementById(canvasId)?.getContext('2d');
    if (!ctx) return;

    if (this.charts.revenue) {
      this.charts.revenue.destroy();
    }

    const labels = timelineData.map(d => d.month);
    const actualData = timelineData.map(d => d.revenue);
    const targetData = timelineData.map(d => d.target);
    const forecastData = timelineData.map(d => d.forecast);

    // Gradient fill for Actual Revenue
    const blueGradient = ctx.createLinearGradient(0, 0, 0, 320);
    blueGradient.addColorStop(0, 'rgba(59, 130, 246, 0.4)');
    blueGradient.addColorStop(1, 'rgba(59, 130, 246, 0.0)');

    // Gradient fill for Forecast
    const orangeGradient = ctx.createLinearGradient(0, 0, 0, 320);
    orangeGradient.addColorStop(0, 'rgba(249, 115, 22, 0.3)');
    orangeGradient.addColorStop(1, 'rgba(249, 115, 22, 0.0)');

    this.charts.revenue = new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Actual Revenue',
            data: actualData,
            borderColor: '#3B82F6',
            backgroundColor: blueGradient,
            borderWidth: 3,
            fill: true,
            tension: 0.35,
            pointRadius: 4,
            pointBackgroundColor: '#3B82F6',
            pointBorderColor: '#0F172A',
            pointBorderWidth: 2,
            pointHoverRadius: 7
          },
          {
            label: 'Target Quota',
            data: targetData,
            borderColor: '#64748B',
            borderWidth: 2,
            borderDash: [6, 6],
            fill: false,
            tension: 0.3,
            pointRadius: 0,
            pointHoverRadius: 4
          },
          {
            label: 'AI Forecast',
            data: forecastData,
            borderColor: '#F97316',
            backgroundColor: orangeGradient,
            borderWidth: 2.5,
            borderDash: [4, 4],
            fill: true,
            tension: 0.35,
            pointRadius: 4,
            pointBackgroundColor: '#F97316',
            pointBorderColor: '#0F172A',
            pointBorderWidth: 2,
            pointHoverRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false
        },
        scales: {
          x: {
            grid: {
              color: 'rgba(51, 65, 85, 0.4)',
              drawBorder: false
            },
            ticks: {
              color: '#94A3B8',
              font: { weight: '500' }
            }
          },
          y: {
            grid: {
              color: 'rgba(51, 65, 85, 0.4)',
              drawBorder: false
            },
            ticks: {
              color: '#94A3B8',
              callback: (val) => '$' + (val / 1000).toLocaleString() + 'k'
            }
          }
        },
        plugins: {
          legend: {
            position: 'top',
            align: 'end',
            labels: {
              usePointStyle: true,
              font: { weight: '600', size: 12 }
            }
          },
          tooltip: {
            callbacks: {
              label: (context) => {
                const label = context.dataset.label || '';
                const val = context.parsed.y;
                if (val === null || val === undefined) return `${label}: --`;
                return `${label}: $${Math.round(val).toLocaleString()}`;
              }
            }
          }
        }
      }
    });
  }

  // 2. Customer Acquisition Metrics (CAC vs LTV)
  renderAcquisitionMetrics(canvasId, acqData) {
    const ctx = document.getElementById(canvasId)?.getContext('2d');
    if (!ctx) return;

    if (this.charts.acquisition) {
      this.charts.acquisition.destroy();
    }

    const labels = acqData.map(d => d.month);
    const cacData = acqData.map(d => d.cac);
    const ltvRatioData = acqData.map(d => d.ltvCacRatio);

    this.charts.acquisition = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          {
            type: 'bar',
            label: 'CAC ($)',
            data: cacData,
            backgroundColor: 'rgba(239, 68, 68, 0.75)',
            borderColor: '#EF4444',
            borderWidth: 1.5,
            borderRadius: 6,
            yAxisID: 'y'
          },
          {
            type: 'line',
            label: 'LTV : CAC Ratio',
            data: ltvRatioData,
            borderColor: '#10B981',
            backgroundColor: 'rgba(16, 185, 129, 0.15)',
            borderWidth: 3,
            pointBackgroundColor: '#10B981',
            pointRadius: 4,
            tension: 0.3,
            fill: false,
            yAxisID: 'y1'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false
        },
        scales: {
          x: {
            grid: { color: 'rgba(51, 65, 85, 0.3)', drawBorder: false },
            ticks: { color: '#94A3B8' }
          },
          y: {
            type: 'linear',
            display: true,
            position: 'left',
            grid: { color: 'rgba(51, 65, 85, 0.4)', drawBorder: false },
            ticks: {
              color: '#EF4444',
              callback: (v) => '$' + v
            },
            title: {
              display: true,
              text: 'Customer Acquisition Cost ($)',
              color: '#EF4444',
              font: { size: 11 }
            }
          },
          y1: {
            type: 'linear',
            display: true,
            position: 'right',
            grid: { drawOnChartArea: false },
            ticks: {
              color: '#10B981',
              callback: (v) => v + 'x'
            },
            title: {
              display: true,
              text: 'LTV / CAC Multiple',
              color: '#10B981',
              font: { size: 11 }
            }
          }
        },
        plugins: {
          legend: {
            position: 'top',
            align: 'end',
            labels: { usePointStyle: true }
          }
        }
      }
    });
  }

  // 3. Conversion Funnel Progression
  renderFunnelChart(canvasId, funnelData) {
    const ctx = document.getElementById(canvasId)?.getContext('2d');
    if (!ctx) return;

    if (this.charts.funnel) {
      this.charts.funnel.destroy();
    }

    const labels = funnelData.map(d => d.stage);
    const counts = funnelData.map(d => d.count);
    const colors = funnelData.map(d => d.color);

    this.charts.funnel = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          data: counts,
          backgroundColor: colors,
          borderRadius: 6,
          borderWidth: 0,
          barPercentage: 0.65
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const stage = funnelData[ctx.dataIndex];
                return `${stage.count.toLocaleString()} leads (${stage.dropoff} drop)`;
              }
            }
          }
        },
        scales: {
          x: {
            grid: { color: 'rgba(51, 65, 85, 0.3)', drawBorder: false },
            ticks: { color: '#94A3B8' }
          },
          y: {
            grid: { display: false },
            ticks: { color: '#E2E8F0', font: { weight: '600' } }
          }
        }
      }
    });
  }

  // 4. Regional Performance Breakdown Donut
  renderRegionalDonut(canvasId, regions) {
    const ctx = document.getElementById(canvasId)?.getContext('2d');
    if (!ctx) return;

    if (this.charts.regional) {
      this.charts.regional.destroy();
    }

    const labels = regions.map(r => r.name);
    const revenues = regions.map(r => r.actualRevenue);
    const colors = regions.map(r => r.color || '#3B82F6');

    this.charts.regional = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: labels,
        datasets: [{
          data: revenues,
          backgroundColor: colors,
          borderColor: '#0F172A',
          borderWidth: 3,
          hoverOffset: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '72%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              usePointStyle: true,
              padding: 14,
              color: '#CBD5E1'
            }
          },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const total = revenues.reduce((a, b) => a + b, 0);
                const val = ctx.parsed;
                const pct = ((val / total) * 100).toFixed(1);
                return ` ${ctx.label}: $${(val / 1000000).toFixed(2)}M (${pct}%)`;
              }
            }
          }
        }
      }
    });
  }

  // 5. Product Tier Breakdown Stacked Chart
  renderProductTiers(canvasId, timelineData) {
    const ctx = document.getElementById(canvasId)?.getContext('2d');
    if (!ctx) return;

    if (this.charts.tiers) {
      this.charts.tiers.destroy();
    }

    const labels = timelineData.slice(0, 8).map(d => d.month);
    const enterprise = timelineData.slice(0, 8).map(d => d.enterprise);
    const smb = timelineData.slice(0, 8).map(d => d.smb);
    const starter = timelineData.slice(0, 8).map(d => d.starter);

    this.charts.tiers = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Enterprise Suite',
            data: enterprise,
            backgroundColor: '#3B82F6',
            borderRadius: 4
          },
          {
            label: 'Professional Cloud',
            data: smb,
            backgroundColor: '#F97316',
            borderRadius: 4
          },
          {
            label: 'Starter AI',
            data: starter,
            backgroundColor: '#10B981',
            borderRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            stacked: true,
            grid: { color: 'rgba(51, 65, 85, 0.3)', drawBorder: false },
            ticks: { color: '#94A3B8' }
          },
          y: {
            stacked: true,
            grid: { color: 'rgba(51, 65, 85, 0.3)', drawBorder: false },
            ticks: {
              color: '#94A3B8',
              callback: (v) => '$' + (v / 1000) + 'k'
            }
          }
        },
        plugins: {
          legend: {
            position: 'top',
            align: 'end',
            labels: { usePointStyle: true }
          }
        }
      }
    });
  }
}
