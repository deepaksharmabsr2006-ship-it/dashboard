/**
 * Supabase Client Integration Layer for Enterprise Sales Dashboard
 * Manages active connection, credential persistence, and queries.
 */

import {
  INITIAL_SALES_REPS,
  INITIAL_REGIONS,
  REVENUE_TIMELINE,
  ACQUISITION_DATA,
  FUNNEL_STAGES,
  generateMockTransactions
} from './mockData.js';

class SupabaseService {
  constructor() {
    this.url = localStorage.getItem('SB_PROJECT_URL') || '';
    this.key = localStorage.getItem('SB_ANON_KEY') || '';
    this.client = null;
    this.isLive = false;
    this.mockTransactions = generateMockTransactions(60);

    this.initClient();
  }

  initClient() {
    if (this.url && this.key && window.supabase) {
      try {
        this.client = window.supabase.createClient(this.url, this.key);
        this.isLive = true;
        console.log('[SupabaseService] Initialized Supabase Live Client successfully.');
      } catch (err) {
        console.warn('[SupabaseService] Failed to initialize Supabase client:', err);
        this.isLive = false;
      }
    } else {
      this.isLive = false;
    }
  }

  setCredentials(url, key) {
    this.url = (url || '').trim();
    this.key = (key || '').trim();
    localStorage.setItem('SB_PROJECT_URL', this.url);
    localStorage.setItem('SB_ANON_KEY', this.key);
    this.initClient();
  }

  clearCredentials() {
    this.url = '';
    this.key = '';
    this.client = null;
    this.isLive = false;
    localStorage.removeItem('SB_PROJECT_URL');
    localStorage.removeItem('SB_ANON_KEY');
  }

  async testConnection(testUrl, testKey) {
    if (!window.supabase) {
      return { success: false, message: 'Supabase library not loaded.' };
    }
    try {
      const tempClient = window.supabase.createClient(testUrl, testKey);
      const { data, error } = await tempClient.from('regional_performance').select('count').limit(1);
      if (error) {
        return { success: false, message: error.message };
      }
      return { success: true, message: 'Connection successful!' };
    } catch (err) {
      return { success: false, message: err.message || 'Network error connecting to Supabase.' };
    }
  }

  async getRevenueTimeline() {
    if (this.isLive && this.client) {
      try {
        const { data, error } = await this.client
          .from('revenue_snapshots')
          .select('*')
          .order('period_date', { ascending: true });
        if (error) throw error;
        if (data && data.length > 0) {
          return data.map(d => ({
            month: new Date(d.period_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
            revenue: Number(d.arr) / 12,
            target: Number(d.target_arr) / 12,
            forecast: Number(d.forecast_arr) / 12,
            enterprise: Number(d.enterprise_revenue) / 12,
            smb: Number(d.professional_revenue) / 12,
            starter: Number(d.starter_revenue) / 12
          }));
        }
      } catch (err) {
        console.warn('[SupabaseService] Error querying revenue_snapshots, falling back to mock:', err);
      }
    }
    return REVENUE_TIMELINE;
  }

  async getAcquisitionMetrics() {
    if (this.isLive && this.client) {
      try {
        const { data, error } = await this.client
          .from('customer_acquisition_metrics')
          .select('*')
          .order('recorded_month', { ascending: true });
        if (error) throw error;
        if (data && data.length > 0) {
          return data.map(d => ({
            month: new Date(d.recorded_month).toLocaleDateString('en-US', { month: 'short' }),
            cac: Number(d.cac),
            ltv: Number(d.ltv),
            ltvCacRatio: Number((d.ltv / d.cac).toFixed(2)),
            leads: d.new_leads,
            mql: d.mql,
            sql: d.sql,
            won: d.closed_won,
            churn: Number(d.churn_rate)
          }));
        }
      } catch (err) {
        console.warn('[SupabaseService] Error querying customer_acquisition_metrics, falling back to mock:', err);
      }
    }
    return ACQUISITION_DATA;
  }

  async getFunnelStages() {
    return FUNNEL_STAGES;
  }

  async getSalesReps() {
    if (this.isLive && this.client) {
      try {
        const { data, error } = await this.client
          .from('sales_reps')
          .select('*')
          .order('revenue_achieved', { ascending: false });
        if (error) throw error;
        if (data && data.length > 0) {
          return data.map(d => ({
            id: d.id,
            name: d.name,
            email: d.email,
            role: d.role,
            avatar: d.avatar_url,
            region: d.region,
            quotaTarget: Number(d.quota_target),
            revenueAchieved: Number(d.revenue_achieved),
            dealsClosed: d.deals_closed,
            winRate: Number(d.win_rate),
            badge: d.badge,
            trend: '+15.2%'
          }));
        }
      } catch (err) {
        console.warn('[SupabaseService] Error querying sales_reps, falling back to mock:', err);
      }
    }
    return INITIAL_SALES_REPS;
  }

  async getRegionalPerformance() {
    if (this.isLive && this.client) {
      try {
        const { data, error } = await this.client
          .from('regional_performance')
          .select('*')
          .order('actual_revenue', { ascending: false });
        if (error) throw error;
        if (data && data.length > 0) {
          return data.map((d, idx) => ({
            id: d.code.toLowerCase(),
            name: d.region,
            code: d.code,
            targetRevenue: Number(d.target_revenue),
            actualRevenue: Number(d.actual_revenue),
            growthRate: Number(d.growth_rate),
            activeAccounts: d.active_accounts,
            topCity: d.code === 'NA' ? 'San Francisco' : (d.code === 'EMEA' ? 'London' : (d.code === 'APAC' ? 'Singapore' : 'São Paulo')),
            share: Math.round((Number(d.actual_revenue) / 12540000) * 100),
            lat: Number(d.lat),
            lng: Number(d.lng),
            color: ['#3B82F6', '#F97316', '#10B981', '#EF4444'][idx % 4]
          }));
        }
      } catch (err) {
        console.warn('[SupabaseService] Error querying regional_performance, falling back to mock:', err);
      }
    }
    return INITIAL_REGIONS;
  }

  async getTransactions(filters = {}) {
    if (this.isLive && this.client) {
      try {
        let query = this.client
          .from('sales_transactions')
          .select('*, sales_reps(name, avatar_url)')
          .order('close_date', { ascending: false });

        if (filters.startDate) query = query.gte('close_date', filters.startDate);
        if (filters.endDate) query = query.lte('close_date', filters.endDate);
        if (filters.region && filters.region !== 'ALL') query = query.eq('region', filters.region);
        if (filters.status && filters.status !== 'ALL') query = query.eq('status', filters.status);

        const { data, error } = await query;
        if (error) throw error;
        if (data && data.length > 0) {
          return data.map(d => ({
            id: d.id,
            transactionCode: d.transaction_code,
            company: d.company,
            customerName: d.customer_name,
            repName: d.sales_reps?.name || 'Assigned Rep',
            repAvatar: d.sales_reps?.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
            region: d.region,
            productTier: d.product_tier,
            dealSize: Number(d.deal_size),
            status: d.status,
            closeDate: d.close_date
          }));
        }
      } catch (err) {
        console.warn('[SupabaseService] Error querying sales_transactions, falling back to mock:', err);
      }
    }

    // Mock filtering logic
    let result = [...this.mockTransactions];
    if (filters.startDate) {
      result = result.filter(t => t.closeDate >= filters.startDate);
    }
    if (filters.endDate) {
      result = result.filter(t => t.closeDate <= filters.endDate);
    }
    if (filters.region && filters.region !== 'ALL') {
      result = result.filter(t => t.region.toLowerCase() === filters.region.toLowerCase());
    }
    if (filters.status && filters.status !== 'ALL') {
      result = result.filter(t => t.status.toLowerCase() === filters.status.toLowerCase());
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(t => 
        t.company.toLowerCase().includes(q) || 
        t.transactionCode.toLowerCase().includes(q) || 
        t.repName.toLowerCase().includes(q)
      );
    }

    return result;
  }
}

export const supabaseService = new SupabaseService();
