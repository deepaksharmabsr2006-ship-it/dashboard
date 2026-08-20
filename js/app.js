/**
 * Main Application Orchestrator for Enterprise Sales Analytics Dashboard
 */

import { supabaseService } from './supabaseClient.js';
import { GlobeVisualizer } from './globe3d.js';
import { ChartManager } from './charts.js';

class DashboardApp {
  constructor() {
    this.chartManager = new ChartManager();
    this.globe = null;

    this.state = {
      dateRange: { start: null, end: null },
      selectedPreset: '30D',
      regionFilter: 'ALL',
      statusFilter: 'ALL',
      searchQuery: '',
      sortColumn: 'closeDate',
      sortOrder: 'desc',
      page: 1,
      pageSize: 7,
      allTransactions: [],
      filteredTransactions: [],
      reps: [],
      regions: [],
      revenueTimeline: [],
      acquisitionMetrics: [],
      funnelStages: []
    };

    this.init();
  }

  async init() {
    this.initDatePresets();
    this.initEventListeners();
    this.init3DGlobe();
    await this.loadAllData();
    this.updateConnectionStatusUI();
  }

  init3DGlobe() {
    try {
      this.globe = new GlobeVisualizer('globe-canvas-container', {
        autoRotate: true,
        rotationSpeed: 0.002
      });
    } catch (e) {
      console.warn('[DashboardApp] 3D Globe initialization error:', e);
    }
  }

  initDatePresets() {
    const today = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(today.getDate() - 30);

    this.state.dateRange = {
      start: thirtyDaysAgo.toISOString().split('T')[0],
      end: today.toISOString().split('T')[0]
    };

    const dateInput = document.getElementById('date-range-picker');
    if (dateInput && typeof flatpickr !== 'undefined') {
      this.fp = flatpickr(dateInput, {
        mode: 'range',
        dateFormat: 'Y-m-d',
        defaultDate: [this.state.dateRange.start, this.state.dateRange.end],
        onChange: (selectedDates, dateStr, instance) => {
          if (selectedDates.length === 2) {
            this.state.dateRange.start = selectedDates[0].toISOString().split('T')[0];
            this.state.dateRange.end = selectedDates[1].toISOString().split('T')[0];
            this.state.selectedPreset = 'CUSTOM';
            this.highlightPresetButton('CUSTOM');
            this.filterAndRenderTransactions();
            this.updateKPIs();
          }
        }
      });
    }
  }

  highlightPresetButton(presetKey) {
    document.querySelectorAll('.date-preset-btn').forEach(btn => {
      if (btn.dataset.preset === presetKey) {
        btn.classList.add('bg-blue-600', 'text-white', 'border-blue-500');
        btn.classList.remove('bg-slate-800/80', 'text-slate-300', 'border-slate-700');
      } else {
        btn.classList.remove('bg-blue-600', 'text-white', 'border-blue-500');
        btn.classList.add('bg-slate-800/80', 'text-slate-300', 'border-slate-700');
      }
    });
  }

  applyDatePreset(preset) {
    const today = new Date();
    let start = new Date();

    if (preset === '7D') {
      start.setDate(today.getDate() - 7);
    } else if (preset === '30D') {
      start.setDate(today.getDate() - 30);
    } else if (preset === 'QTD') {
      const quarterMonth = Math.floor(today.getMonth() / 3) * 3;
      start = new Date(today.getFullYear(), quarterMonth, 1);
    } else if (preset === 'YTD') {
      start = new Date(today.getFullYear(), 0, 1);
    } else if (preset === 'ALL') {
      start = new Date('2025-01-01');
    }

    this.state.selectedPreset = preset;
    this.state.dateRange.start = start.toISOString().split('T')[0];
    this.state.dateRange.end = today.toISOString().split('T')[0];

    if (this.fp) {
      this.fp.setDate([this.state.dateRange.start, this.state.dateRange.end], false);
    }

    this.highlightPresetButton(preset);
    this.filterAndRenderTransactions();
    this.updateKPIs();
  }

  initEventListeners() {
    // Date preset buttons
    document.querySelectorAll('.date-preset-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const preset = e.currentTarget.dataset.preset;
        this.applyDatePreset(preset);
      });
    });

    // Table Search Filter
    const searchInput = document.getElementById('table-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.state.searchQuery = e.target.value;
        this.state.page = 1;
        this.filterAndRenderTransactions();
      });
    }

    // Region Dropdown Filter
    const regionSelect = document.getElementById('table-region-filter');
    if (regionSelect) {
      regionSelect.addEventListener('change', (e) => {
        this.state.regionFilter = e.target.value;
        this.state.page = 1;
        this.filterAndRenderTransactions();
      });
    }

    // Status Dropdown Filter
    const statusSelect = document.getElementById('table-status-filter');
    if (statusSelect) {
      statusSelect.addEventListener('change', (e) => {
        this.state.statusFilter = e.target.value;
        this.state.page = 1;
        this.filterAndRenderTransactions();
      });
    }

    // CSV Export Button
    const exportBtn = document.getElementById('export-csv-btn');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => this.exportTableToCSV());
    }

    // Table Header Sorting
    document.querySelectorAll('th[data-sort]').forEach(th => {
      th.addEventListener('click', () => {
        const column = th.dataset.sort;
        if (this.state.sortColumn === column) {
          this.state.sortOrder = this.state.sortOrder === 'asc' ? 'desc' : 'asc';
        } else {
          this.state.sortColumn = column;
          this.state.sortOrder = 'desc';
        }
        this.updateSortHeaders();
        this.filterAndRenderTransactions();
      });
    });

    // Pagination
    document.getElementById('prev-page-btn')?.addEventListener('click', () => {
      if (this.state.page > 1) {
        this.state.page--;
        this.renderTableRows();
      }
    });

    document.getElementById('next-page-btn')?.addEventListener('click', () => {
      const maxPage = Math.ceil(this.state.filteredTransactions.length / this.state.pageSize) || 1;
      if (this.state.page < maxPage) {
        this.state.page++;
        this.renderTableRows();
      }
    });

    // Supabase Modal Triggers
    document.getElementById('supabase-modal-open-btn')?.addEventListener('click', () => {
      this.openSupabaseModal();
    });
    document.getElementById('supabase-modal-close-btn')?.addEventListener('click', () => {
      this.closeSupabaseModal();
    });
    document.getElementById('save-supabase-btn')?.addEventListener('click', () => {
      this.saveSupabaseConfig();
    });
    document.getElementById('test-supabase-btn')?.addEventListener('click', () => {
      this.testSupabaseConfig();
    });
    document.getElementById('reset-mock-btn')?.addEventListener('click', () => {
      this.resetToMockData();
    });
  }

  async loadAllData() {
    // Show spinner if needed
    const [timeline, acq, funnel, reps, regions, transactions] = await Promise.all([
      supabaseService.getRevenueTimeline(),
      supabaseService.getAcquisitionMetrics(),
      supabaseService.getFunnelStages(),
      supabaseService.getSalesReps(),
      supabaseService.getRegionalPerformance(),
      supabaseService.getTransactions()
    ]);

    this.state.revenueTimeline = timeline;
    this.state.acquisitionMetrics = acq;
    this.state.funnelStages = funnel;
    this.state.reps = reps;
    this.state.regions = regions;
    this.state.allTransactions = transactions;

    // Render Charts
    this.chartManager.renderRevenueTrends('revenue-trend-chart', this.state.revenueTimeline);
    this.chartManager.renderAcquisitionMetrics('acquisition-metrics-chart', this.state.acquisitionMetrics);
    this.chartManager.renderFunnelChart('funnel-progression-chart', this.state.funnelStages);
    this.chartManager.renderRegionalDonut('regional-breakdown-chart', this.state.regions);
    this.chartManager.renderProductTiers('product-tier-chart', this.state.revenueTimeline);

    // Render HTML components
    this.renderLeaderboard();
    this.renderTopRegionsFloatingList();
    this.filterAndRenderTransactions();
    this.updateKPIs();
  }

  filterAndRenderTransactions() {
    let list = [...this.state.allTransactions];

    // Filter Date Range
    if (this.state.dateRange.start) {
      list = list.filter(t => t.closeDate >= this.state.dateRange.start);
    }
    if (this.state.dateRange.end) {
      list = list.filter(t => t.closeDate <= this.state.dateRange.end);
    }

    // Filter Region
    if (this.state.regionFilter !== 'ALL') {
      list = list.filter(t => t.region.toLowerCase() === this.state.regionFilter.toLowerCase());
    }

    // Filter Status
    if (this.state.statusFilter !== 'ALL') {
      list = list.filter(t => t.status.toLowerCase() === this.state.statusFilter.toLowerCase());
    }

    // Search Query
    if (this.state.searchQuery.trim() !== '') {
      const q = this.state.searchQuery.toLowerCase();
      list = list.filter(t => 
        t.company.toLowerCase().includes(q) ||
        t.transactionCode.toLowerCase().includes(q) ||
        t.repName.toLowerCase().includes(q) ||
        t.productTier.toLowerCase().includes(q)
      );
    }

    // Sorting
    list.sort((a, b) => {
      let valA = a[this.state.sortColumn];
      let valB = b[this.state.sortColumn];

      if (this.state.sortColumn === 'dealSize') {
        valA = Number(valA);
        valB = Number(valB);
      } else {
        valA = String(valA).toLowerCase();
        valB = String(valB).toLowerCase();
      }

      if (valA < valB) return this.state.sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return this.state.sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    this.state.filteredTransactions = list;
    this.renderTableRows();
  }

  renderTableRows() {
    const tbody = document.getElementById('transactions-table-body');
    if (!tbody) return;

    const total = this.state.filteredTransactions.length;
    const startIdx = (this.state.page - 1) * this.state.pageSize;
    const endIdx = Math.min(startIdx + this.state.pageSize, total);
    const pageItems = this.state.filteredTransactions.slice(startIdx, endIdx);

    // Update pagination count text
    const infoSpan = document.getElementById('table-pagination-info');
    if (infoSpan) {
      infoSpan.innerText = total === 0 ? 'Showing 0 of 0 deals' : `Showing ${startIdx + 1}-${endIdx} of ${total} deals`;
    }

    if (pageItems.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" class="text-center py-12 text-slate-400">
            <div class="flex flex-col items-center justify-center space-y-2">
              <i data-lucide="search-x" class="w-8 h-8 text-slate-500"></i>
              <p class="text-sm font-medium">No transactions match your current filters</p>
              <button onclick="window.dashboard.resetFilters()" class="text-xs text-blue-400 hover:underline">Reset Filters</button>
            </div>
          </td>
        </tr>
      `;
      if (window.lucide) window.lucide.createIcons();
      return;
    }

    tbody.innerHTML = pageItems.map(item => {
      const statusClass = item.status === 'Won' ? 'status-won' :
                          item.status === 'In Progress' ? 'status-progress' :
                          item.status === 'Lead' ? 'status-lead' : 'status-churned';

      return `
        <tr class="border-b border-slate-800/60 hover:bg-slate-800/40 transition-colors group">
          <td class="py-3.5 px-4 font-mono-tabular text-xs font-semibold text-blue-400">${item.transactionCode}</td>
          <td class="py-3.5 px-4">
            <div class="font-medium text-slate-100 text-sm">${item.company}</div>
            <div class="text-xs text-slate-400">${item.customerName}</div>
          </td>
          <td class="py-3.5 px-4">
            <div class="flex items-center space-x-2">
              <img src="${item.repAvatar}" alt="${item.repName}" class="w-6 h-6 rounded-full object-cover border border-slate-700" />
              <span class="text-xs text-slate-300">${item.repName}</span>
            </div>
          </td>
          <td class="py-3.5 px-4">
            <span class="text-xs px-2.5 py-1 rounded bg-slate-800/80 border border-slate-700 text-slate-300">${item.region}</span>
          </td>
          <td class="py-3.5 px-4 text-xs text-slate-300">${item.productTier}</td>
          <td class="py-3.5 px-4 font-mono-tabular font-bold text-sm text-right text-emerald-400">
            $${Number(item.dealSize).toLocaleString()}
          </td>
          <td class="py-3.5 px-4 text-center">
            <span class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full inline-block ${statusClass}">
              ${item.status}
            </span>
          </td>
        </tr>
      `;
    }).join('');

    if (window.lucide) window.lucide.createIcons();
  }

  updateSortHeaders() {
    document.querySelectorAll('th[data-sort]').forEach(th => {
      const col = th.dataset.sort;
      const icon = th.querySelector('.sort-icon');
      if (icon) {
        if (this.state.sortColumn === col) {
          icon.innerHTML = this.state.sortOrder === 'asc' ? '↑' : '↓';
          icon.classList.add('text-blue-400');
        } else {
          icon.innerHTML = '↕';
          icon.classList.remove('text-blue-400');
        }
      }
    });
  }

  updateKPIs() {
    const list = this.state.filteredTransactions;
    const wonList = list.filter(t => t.status === 'Won');
    
    // Revenue Won in current filter window
    const totalWonRevenue = wonList.reduce((acc, t) => acc + Number(t.dealSize), 0);
    const winRate = list.length > 0 ? ((wonList.length / list.length) * 100).toFixed(1) : '0.0';
    const activeDeals = list.filter(t => t.status === 'In Progress' || t.status === 'Lead').length;

    // Update DOM
    const wonRevEl = document.getElementById('kpi-booked-revenue');
    if (wonRevEl) wonRevEl.innerText = `$${(totalWonRevenue / 1000000).toFixed(2)}M`;

    const winRateEl = document.getElementById('kpi-win-rate');
    if (winRateEl) winRateEl.innerText = `${winRate}%`;

    const activeDealsEl = document.getElementById('kpi-active-deals');
    if (activeDealsEl) activeDealsEl.innerText = activeDeals;

    const totalDealsEl = document.getElementById('kpi-total-deals');
    if (totalDealsEl) totalDealsEl.innerText = list.length;
  }

  renderLeaderboard() {
    const container = document.getElementById('leaderboard-container');
    if (!container) return;

    container.innerHTML = this.state.reps.map((rep, idx) => {
      const attainmentPct = Math.round((rep.revenueAchieved / rep.quotaTarget) * 100);
      const isOverQuota = attainmentPct >= 100;
      const badgeClass = rep.badge.includes('President') ? 'badge-president' :
                         rep.badge.includes('Closer') ? 'badge-closer' :
                         rep.badge.includes('Crusher') ? 'badge-crusher' : 'badge-star';

      return `
        <div class="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80 hover:border-blue-500/40 transition-all group">
          <div class="flex items-center space-x-3.5">
            <div class="relative">
              <span class="absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${idx === 0 ? 'bg-amber-400 text-slate-950 shadow-lg shadow-amber-400/30' : 'bg-slate-800 text-slate-300'}">
                #${idx + 1}
              </span>
              <img src="${rep.avatar}" alt="${rep.name}" class="w-11 h-11 rounded-full object-cover border-2 border-slate-700 group-hover:border-blue-400 transition-colors" />
            </div>
            <div>
              <div class="flex items-center space-x-2">
                <h4 class="text-sm font-semibold text-slate-100">${rep.name}</h4>
                <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full ${badgeClass}">${rep.badge}</span>
              </div>
              <div class="text-xs text-slate-400 flex items-center space-x-2 mt-0.5">
                <span>${rep.region}</span>
                <span>•</span>
                <span class="text-emerald-400 font-medium">${rep.dealsClosed} deals closed</span>
                <span>•</span>
                <span class="text-blue-400 font-medium">${rep.winRate}% win rate</span>
              </div>
            </div>
          </div>

          <div class="text-right">
            <div class="font-mono-tabular text-sm font-bold text-slate-100">
              $${(rep.revenueAchieved / 1000).toFixed(0)}k
            </div>
            <div class="text-xs flex items-center justify-end space-x-1.5 mt-0.5">
              <div class="w-16 bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div class="h-full ${isOverQuota ? 'bg-gradient-to-r from-blue-500 to-emerald-400' : 'bg-blue-500'}" style="width: ${Math.min(attainmentPct, 100)}%"></div>
              </div>
              <span class="text-[11px] font-mono-tabular font-semibold ${isOverQuota ? 'text-emerald-400' : 'text-blue-400'}">
                ${attainmentPct}%
              </span>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  renderTopRegionsFloatingList() {
    const container = document.getElementById('floating-regions-list');
    if (!container) return;

    container.innerHTML = this.state.regions.map(r => {
      const attainment = Math.round((r.actualRevenue / r.targetRevenue) * 100);
      return `
        <div class="p-3 rounded-lg bg-slate-900/60 border border-slate-800 flex items-center justify-between">
          <div class="flex items-center space-x-3">
            <div class="w-3 h-3 rounded-full" style="background-color: ${r.color}"></div>
            <div>
              <div class="text-xs font-semibold text-slate-200">${r.name}</div>
              <div class="text-[11px] text-slate-400 font-mono-tabular">$${(r.actualRevenue / 1000000).toFixed(2)}M • ${r.activeAccounts} accts</div>
            </div>
          </div>
          <div class="text-right">
            <span class="text-xs font-bold text-emerald-400 font-mono-tabular">+${r.growthRate}%</span>
            <div class="text-[10px] text-slate-400">${attainment}% target</div>
          </div>
        </div>
      `;
    }).join('');
  }

  exportTableToCSV() {
    const headers = ['Transaction Code', 'Company', 'Customer Name', 'Rep Name', 'Region', 'Product Tier', 'Deal Size ($)', 'Status', 'Close Date'];
    const rows = this.state.filteredTransactions.map(t => [
      t.transactionCode,
      `"${t.company.replace(/"/g, '""')}"`,
      `"${t.customerName.replace(/"/g, '""')}"`,
      `"${t.repName.replace(/"/g, '""')}"`,
      t.region,
      `"${t.productTier}"`,
      t.dealSize,
      t.status,
      t.closeDate
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Sales_Analytics_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  resetFilters() {
    this.state.regionFilter = 'ALL';
    this.state.statusFilter = 'ALL';
    this.state.searchQuery = '';
    const regionSelect = document.getElementById('table-region-filter');
    if (regionSelect) regionSelect.value = 'ALL';
    const statusSelect = document.getElementById('table-status-filter');
    if (statusSelect) statusSelect.value = 'ALL';
    const searchInput = document.getElementById('table-search-input');
    if (searchInput) searchInput.value = '';
    this.applyDatePreset('30D');
  }

  // Supabase Modal & Credentials
  openSupabaseModal() {
    const modal = document.getElementById('supabase-config-modal');
    if (modal) {
      document.getElementById('sb-url-input').value = supabaseService.url;
      document.getElementById('sb-key-input').value = supabaseService.key;
      document.getElementById('sb-test-status').innerHTML = '';
      modal.classList.remove('hidden');
    }
  }

  closeSupabaseModal() {
    const modal = document.getElementById('supabase-config-modal');
    if (modal) modal.classList.add('hidden');
  }

  async testSupabaseConfig() {
    const url = document.getElementById('sb-url-input').value;
    const key = document.getElementById('sb-key-input').value;
    const statusEl = document.getElementById('sb-test-status');
    statusEl.innerHTML = '<span class="text-blue-400 flex items-center space-x-1.5"><i data-lucide="loader-2" class="w-4 h-4 animate-spin"></i><span>Testing connection...</span></span>';
    if (window.lucide) window.lucide.createIcons();

    const result = await supabaseService.testConnection(url, key);
    if (result.success) {
      statusEl.innerHTML = '<span class="text-emerald-400 font-medium">✓ Connection successful! Tables detected.</span>';
    } else {
      statusEl.innerHTML = `<span class="text-red-400 font-medium">✗ Error: ${result.message}</span>`;
    }
  }

  async saveSupabaseConfig() {
    const url = document.getElementById('sb-url-input').value;
    const key = document.getElementById('sb-key-input').value;
    supabaseService.setCredentials(url, key);
    this.closeSupabaseModal();
    await this.loadAllData();
    this.updateConnectionStatusUI();
  }

  async resetToMockData() {
    supabaseService.clearCredentials();
    this.closeSupabaseModal();
    await this.loadAllData();
    this.updateConnectionStatusUI();
  }

  updateConnectionStatusUI() {
    const badge = document.getElementById('sync-status-badge');
    if (!badge) return;

    if (supabaseService.isLive) {
      badge.innerHTML = `
        <span class="w-2 h-2 rounded-full bg-emerald-400 pulse-indicator mr-2"></span>
        <span class="text-xs font-semibold text-emerald-400">Supabase Connected</span>
      `;
      badge.classList.remove('bg-slate-800', 'border-slate-700');
      badge.classList.add('bg-emerald-950/50', 'border-emerald-700/50');
    } else {
      badge.innerHTML = `
        <span class="w-2 h-2 rounded-full bg-blue-400 pulse-indicator mr-2"></span>
        <span class="text-xs font-semibold text-slate-300">Live Demo Mode</span>
      `;
      badge.classList.remove('bg-emerald-950/50', 'border-emerald-700/50');
      badge.classList.add('bg-slate-800', 'border-slate-700');
    }
  }
}

// Instantiate on DOM Load
window.addEventListener('DOMContentLoaded', () => {
  window.dashboard = new DashboardApp();
  if (window.lucide) window.lucide.createIcons();
});
