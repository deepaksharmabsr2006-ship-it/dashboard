# Supabase Backend Integration Guide for Sales Analytics Dashboard

This document details the exact API requirements, PostgreSQL table schemas, REST / JavaScript client queries, and environment setup to connect your Supabase database to this dashboard.

---

## 1. Quick Setup in Supabase

1. Go to your [Supabase Dashboard](https://app.supabase.com/) and create or open your project.
2. Navigate to the **SQL Editor** in the left sidebar.
3. Open the provided [`supabase_schema.sql`](file:///C:/Users/Deepak%20Sharma/.gemini/antigravity/scratch/sales-analytics-dashboard/supabase_schema.sql) file, copy the entire script, and paste it into the SQL Editor.
4. Click **Run**. This will:
   - Create all 5 required tables (`sales_reps`, `regional_performance`, `sales_transactions`, `customer_acquisition_metrics`, `revenue_snapshots`).
   - Create optimized indexes on foreign keys, dates, and regions.
   - Configure public read Row Level Security (RLS) policies for secure dashboard access.
   - Populate realistic initial seed data so your dashboard is instantly operational.

---

## 2. API Credentials

From your Supabase Project:
- Navigate to **Project Settings** > **API**.
- Copy:
  - **Project URL** (e.g., `https://your-project-id.supabase.co`)
  - **API Key** (Use the `anon` / `public` key)

Open the dashboard in your browser and click the **⚡ Supabase Sync** button in the top navigation bar. Enter your Project URL and Anon Key to switch to **Live Supabase Mode**.

---

## 3. Database Tables & Field Specifications

### Table 1: `sales_transactions`
Contains individual deal and transaction events.

| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | `UUID (PK)` | Unique transaction identifier |
| `transaction_code` | `TEXT` | Human-readable code e.g. `TRX-98421` |
| `customer_name` | `TEXT` | Contact person name |
| `company` | `TEXT` | Client enterprise name |
| `deal_size` | `NUMERIC(12,2)`| Revenue value in USD |
| `status` | `TEXT` | `'Won'`, `'In Progress'`, `'Lead'`, or `'Churned'` |
| `region` | `TEXT` | `'North America'`, `'EMEA'`, `'APAC'`, or `'LATAM'` |
| `rep_id` | `UUID (FK)` | Reference to `sales_reps.id` |
| `product_tier` | `TEXT` | `'Enterprise Suite'`, `'Professional Cloud'`, etc. |
| `close_date` | `DATE` | Transaction / target closing date |
| `created_at` | `TIMESTAMPTZ`| Creation timestamp |

### Table 2: `sales_reps`
Leaderboard rankings, quotas, and quota attainment.

| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | `UUID (PK)` | Rep unique ID |
| `name` | `TEXT` | Full name |
| `email` | `TEXT` | Rep email address |
| `role` | `TEXT` | E.g. `VP of Strategic Accounts` |
| `avatar_url` | `TEXT` | Photo avatar URL |
| `region` | `TEXT` | Regional assignment |
| `quota_target` | `NUMERIC(12,2)`| Target quota in USD |
| `revenue_achieved` | `NUMERIC(12,2)`| Actual booked revenue in USD |
| `deals_closed` | `INTEGER` | Number of closed won deals |
| `win_rate` | `NUMERIC(5,2)` | Win rate percentage (e.g. `74.2`) |
| `badge` | `TEXT` | E.g. `President's Club`, `Top Closer` |

### Table 3: `customer_acquisition_metrics`
CAC, LTV, conversion funnel stages, and monthly churn rates.

| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | `UUID (PK)` | Metric row ID |
| `recorded_month` | `DATE` | Month snapshot date (e.g. `2026-08-01`) |
| `cac` | `NUMERIC(10,2)`| Customer Acquisition Cost in USD |
| `ltv` | `NUMERIC(10,2)`| Customer Lifetime Value in USD |
| `new_leads` | `INTEGER` | Total incoming leads |
| `mql` | `INTEGER` | Marketing Qualified Leads |
| `sql` | `INTEGER` | Sales Qualified Leads |
| `closed_won` | `INTEGER` | Deals won in period |
| `churn_rate` | `NUMERIC(5,2)` | Churn percentage (e.g. `1.45`) |
| `paid_spend` | `NUMERIC(10,2)`| Marketing spend |

### Table 4: `regional_performance`
Regional revenue goals, geo-coordinates for 3D globe plotting, and growth rates.

| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | `UUID (PK)` | Region row ID |
| `region` | `TEXT` | Name of territory |
| `code` | `TEXT` | Abbreviation (`NA`, `EMEA`, `APAC`, `LATAM`) |
| `target_revenue` | `NUMERIC(14,2)`| Revenue target |
| `actual_revenue` | `NUMERIC(14,2)`| Actual revenue achieved |
| `growth_rate` | `NUMERIC(5,2)` | YoY Growth % |
| `active_accounts`| `INTEGER` | Enterprise account count |
| `lat` / `lng` | `NUMERIC(8,4)` | Geo coordinates for 3D Earth projection |

### Table 5: `revenue_snapshots`
Monthly revenue trends, target benchmarks, and product tier breakdowns.

| Column | Type | Description |
| :--- | :--- | :--- |
| `period_date` | `DATE` | Period starting date |
| `arr` | `NUMERIC(14,2)`| Annual Recurring Revenue |
| `mrr` | `NUMERIC(12,2)`| Monthly Recurring Revenue |
| `target_arr` | `NUMERIC(14,2)`| Target benchmark |
| `forecast_arr` | `NUMERIC(14,2)`| AI / ML forecasted ARR |
| `enterprise_revenue` | `NUMERIC(14,2)` | Enterprise tier revenue |
| `professional_revenue` | `NUMERIC(14,2)` | Professional tier revenue |
| `starter_revenue` | `NUMERIC(14,2)` | Starter tier revenue |

---

## 4. API Endpoints / Supabase JS Query Examples

The dashboard's [`supabaseClient.js`](file:///C:/Users/Deepak%20Sharma/.gemini/antigravity/scratch/sales-analytics-dashboard/js/supabaseClient.js) automatically executes these standard REST/PostgREST queries:

### Fetching Revenue Trends:
```javascript
const { data, error } = await supabase
  .from('revenue_snapshots')
  .select('*')
  .order('period_date', { ascending: true });
```

### Fetching Leaderboard Reps:
```javascript
const { data, error } = await supabase
  .from('sales_reps')
  .select('*')
  .order('revenue_achieved', { ascending: false });
```

### Fetching Transactions with Date Filtering:
```javascript
const { data, error } = await supabase
  .from('sales_transactions')
  .select('*, sales_reps(name, avatar_url)')
  .gte('close_date', startDate)
  .lte('close_date', endDate)
  .order('close_date', { ascending: false });
```

---

## 5. Security & Row Level Security (RLS)

All tables have RLS enabled with a public `SELECT` policy for anonymous keys:
```sql
CREATE POLICY "Public Read Access" ON sales_transactions FOR SELECT USING (true);
```
For write operations or admin-only views, you can attach Supabase Auth JWT headers and update policies accordingly.
