-- ==============================================================================
-- SUPABASE POSTGRESQL SCHEMA FOR ENTERPRISE SALES ANALYTICS DASHBOARD
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. SALES REPS TABLE
CREATE TABLE IF NOT EXISTS sales_reps (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    role TEXT DEFAULT 'Account Executive',
    avatar_url TEXT,
    region TEXT NOT NULL,
    quota_target NUMERIC(12, 2) NOT NULL DEFAULT 100000.00,
    revenue_achieved NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    deals_closed INTEGER NOT NULL DEFAULT 0,
    win_rate NUMERIC(5, 2) NOT NULL DEFAULT 0.00, -- in percentage e.g. 74.2
    badge TEXT DEFAULT 'Rising Star', -- 'President''s Club', 'Top Closer', 'Rising Star', 'Quota Crusher'
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. REGIONAL PERFORMANCE TABLE
CREATE TABLE IF NOT EXISTS regional_performance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    region TEXT UNIQUE NOT NULL, -- 'North America', 'EMEA', 'APAC', 'LATAM'
    code TEXT NOT NULL, -- 'NA', 'EMEA', 'APAC', 'LATAM'
    target_revenue NUMERIC(14, 2) NOT NULL,
    actual_revenue NUMERIC(14, 2) NOT NULL,
    growth_rate NUMERIC(5, 2) NOT NULL, -- in percentage
    active_accounts INTEGER NOT NULL,
    lat NUMERIC(8, 4) NOT NULL,
    lng NUMERIC(8, 4) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. SALES TRANSACTIONS / DEALS TABLE
CREATE TABLE IF NOT EXISTS sales_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    transaction_code TEXT UNIQUE NOT NULL,
    customer_name TEXT NOT NULL,
    company TEXT NOT NULL,
    deal_size NUMERIC(12, 2) NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('Won', 'In Progress', 'Lead', 'Churned')),
    region TEXT NOT NULL,
    rep_id UUID REFERENCES sales_reps(id) ON DELETE SET NULL,
    product_tier TEXT NOT NULL CHECK (product_tier IN ('Enterprise Suite', 'Professional Cloud', 'Starter AI', 'Custom Infrastructure')),
    close_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. CUSTOMER ACQUISITION & UNIT ECONOMICS TABLE
CREATE TABLE IF NOT EXISTS customer_acquisition_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recorded_month DATE NOT NULL UNIQUE,
    cac NUMERIC(10, 2) NOT NULL, -- Customer Acquisition Cost ($)
    ltv NUMERIC(10, 2) NOT NULL, -- Lifetime Value ($)
    new_leads INTEGER NOT NULL,
    mql INTEGER NOT NULL, -- Marketing Qualified Leads
    sql INTEGER NOT NULL, -- Sales Qualified Leads
    closed_won INTEGER NOT NULL,
    churn_rate NUMERIC(5, 2) NOT NULL, -- % e.g. 1.85
    organic_spend NUMERIC(10, 2) DEFAULT 0,
    paid_spend NUMERIC(10, 2) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. REVENUE SNAPSHOTS (MONTHLY / QUARTERLY TRENDS)
CREATE TABLE IF NOT EXISTS revenue_snapshots (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    period_date DATE NOT NULL UNIQUE,
    arr NUMERIC(14, 2) NOT NULL,
    mrr NUMERIC(12, 2) NOT NULL,
    target_arr NUMERIC(14, 2) NOT NULL,
    forecast_arr NUMERIC(14, 2) NOT NULL,
    enterprise_revenue NUMERIC(14, 2) NOT NULL,
    professional_revenue NUMERIC(14, 2) NOT NULL,
    starter_revenue NUMERIC(14, 2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. INDEXES FOR PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_transactions_region ON sales_transactions(region);
CREATE INDEX IF NOT EXISTS idx_transactions_status ON sales_transactions(status);
CREATE INDEX IF NOT EXISTS idx_transactions_close_date ON sales_transactions(close_date);
CREATE INDEX IF NOT EXISTS idx_transactions_rep_id ON sales_transactions(rep_id);
CREATE INDEX IF NOT EXISTS idx_reps_region ON sales_reps(region);

-- 8. ROW LEVEL SECURITY (RLS)
ALTER TABLE sales_reps ENABLE ROW LEVEL SECURITY;
ALTER TABLE regional_performance ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_acquisition_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE revenue_snapshots ENABLE ROW LEVEL SECURITY;

-- Allow public read access with anonymous API key for dashboard viewing
CREATE POLICY "Public Read Access for sales_reps" ON sales_reps FOR SELECT USING (true);
CREATE POLICY "Public Read Access for regional_performance" ON regional_performance FOR SELECT USING (true);
CREATE POLICY "Public Read Access for sales_transactions" ON sales_transactions FOR SELECT USING (true);
CREATE POLICY "Public Read Access for customer_acquisition_metrics" ON customer_acquisition_metrics FOR SELECT USING (true);
CREATE POLICY "Public Read Access for revenue_snapshots" ON revenue_snapshots FOR SELECT USING (true);

-- 9. SEED DATA GENERATION
-- Insert Sales Reps
INSERT INTO sales_reps (name, email, role, avatar_url, region, quota_target, revenue_achieved, deals_closed, win_rate, badge)
VALUES 
    ('Elena Rostova', 'elena.r@enterprise.io', 'VP of Strategic Accounts', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80', 'North America', 1200000, 1540000, 38, 74.2, 'President''s Club'),
    ('Marcus Vance', 'marcus.v@enterprise.io', 'Principal Enterprise Exec', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80', 'EMEA', 1000000, 1180000, 29, 69.5, 'Top Closer'),
    ('Aria Chen', 'aria.c@enterprise.io', 'Senior Account Exec', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80', 'APAC', 850000, 960000, 34, 71.0, 'Quota Crusher'),
    ('Liam O''Connor', 'liam.o@enterprise.io', 'Enterprise Account Exec', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80', 'North America', 900000, 890000, 24, 62.4, 'Rising Star'),
    ('Sofia Alvarez', 'sofia.a@enterprise.io', 'LATAM Sales Director', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80', 'LATAM', 700000, 780000, 26, 66.8, 'Top Closer'),
    ('Kenji Takahashi', 'kenji.t@enterprise.io', 'APAC Strategic Lead', 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&auto=format&fit=crop&q=80', 'APAC', 800000, 810000, 22, 64.1, 'Rising Star')
ON CONFLICT (email) DO NOTHING;

-- Insert Regional Performance
INSERT INTO regional_performance (region, code, target_revenue, actual_revenue, growth_rate, active_accounts, lat, lng)
VALUES
    ('North America', 'NA', 4200000, 4850000, 28.4, 430, 37.7749, -122.4194),
    ('EMEA', 'EMEA', 3100000, 3420000, 22.1, 310, 51.5074, -0.1278),
    ('APAC', 'APAC', 2400000, 2790000, 34.6, 265, 1.3521, 103.8198),
    ('LATAM', 'LATAM', 1300000, 1480000, 19.8, 140, -23.5505, -46.6333)
ON CONFLICT (region) DO NOTHING;

-- Insert Revenue Snapshots
INSERT INTO revenue_snapshots (period_date, arr, mrr, target_arr, forecast_arr, enterprise_revenue, professional_revenue, starter_revenue)
VALUES
    ('2026-01-01', 8200000, 683333, 8000000, 8150000, 4920000, 2460000, 820000),
    ('2026-02-01', 8650000, 720833, 8400000, 8600000, 5200000, 2580000, 870000),
    ('2026-03-01', 9100000, 758333, 8800000, 9050000, 5500000, 2700000, 900000),
    ('2026-04-01', 9750000, 812500, 9300000, 9600000, 5950000, 2850000, 950000),
    ('2026-05-01', 10400000, 866666, 9800000, 10200000, 6400000, 3000000, 1000000),
    ('2026-06-01', 11150000, 929166, 10400000, 10900000, 6900000, 3200000, 1050000),
    ('2026-07-01', 11900000, 991666, 11000000, 11600000, 7450000, 3350000, 1100000),
    ('2026-08-01', 12540000, 1045000, 11600000, 12400000, 7900000, 3500000, 1140000)
ON CONFLICT (period_date) DO NOTHING;

-- Insert Customer Acquisition Metrics
INSERT INTO customer_acquisition_metrics (recorded_month, cac, ltv, new_leads, mql, sql, closed_won, churn_rate, organic_spend, paid_spend)
VALUES
    ('2026-01-01', 1420, 9400, 4800, 2100, 750, 142, 2.1, 45000, 156000),
    ('2026-02-01', 1380, 9700, 5200, 2300, 820, 158, 2.0, 48000, 170000),
    ('2026-03-01', 1340, 10100, 5700, 2600, 910, 174, 1.9, 52000, 181000),
    ('2026-04-01', 1290, 10600, 6100, 2850, 990, 192, 1.8, 55000, 192000),
    ('2026-05-01', 1250, 11200, 6600, 3100, 1080, 215, 1.7, 59000, 209000),
    ('2026-06-01', 1210, 11800, 7200, 3450, 1200, 238, 1.6, 63000, 224000),
    ('2026-07-01', 1180, 12300, 7800, 3750, 1310, 262, 1.5, 68000, 241000),
    ('2026-08-01', 1140, 12900, 8400, 4100, 1440, 290, 1.4, 73000, 257000)
ON CONFLICT (recorded_month) DO NOTHING;
