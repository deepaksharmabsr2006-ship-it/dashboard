/**
 * Mock Data Engine for Enterprise Sales Analytics Dashboard
 * Provides rich, realistic financial, transactional, and cohort datasets.
 */

export const INITIAL_SALES_REPS = [
  {
    id: 'rep-1',
    name: 'Elena Rostova',
    email: 'elena.r@enterprise.io',
    role: 'VP of Strategic Accounts',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    region: 'North America',
    quotaTarget: 1200000,
    revenueAchieved: 1540000,
    dealsClosed: 38,
    winRate: 74.2,
    badge: "President's Club",
    trend: '+18.4%'
  },
  {
    id: 'rep-2',
    name: 'Marcus Vance',
    email: 'marcus.v@enterprise.io',
    role: 'Principal Enterprise Exec',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    region: 'EMEA',
    quotaTarget: 1000000,
    revenueAchieved: 1180000,
    dealsClosed: 29,
    winRate: 69.5,
    badge: 'Top Closer',
    trend: '+12.1%'
  },
  {
    id: 'rep-3',
    name: 'Aria Chen',
    email: 'aria.c@enterprise.io',
    role: 'Senior Account Exec',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    region: 'APAC',
    quotaTarget: 850000,
    revenueAchieved: 960000,
    dealsClosed: 34,
    winRate: 71.0,
    badge: 'Quota Crusher',
    trend: '+24.5%'
  },
  {
    id: 'rep-4',
    name: "Liam O'Connor",
    email: 'liam.o@enterprise.io',
    role: 'Enterprise Account Exec',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    region: 'North America',
    quotaTarget: 900000,
    revenueAchieved: 890000,
    dealsClosed: 24,
    winRate: 62.4,
    badge: 'Rising Star',
    trend: '+8.7%'
  },
  {
    id: 'rep-5',
    name: 'Sofia Alvarez',
    email: 'sofia.a@enterprise.io',
    role: 'LATAM Sales Director',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    region: 'LATAM',
    quotaTarget: 700000,
    revenueAchieved: 780000,
    dealsClosed: 26,
    winRate: 66.8,
    badge: 'Top Closer',
    trend: '+15.3%'
  },
  {
    id: 'rep-6',
    name: 'Kenji Takahashi',
    email: 'kenji.t@enterprise.io',
    role: 'APAC Strategic Lead',
    avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&auto=format&fit=crop&q=80',
    region: 'APAC',
    quotaTarget: 800000,
    revenueAchieved: 810000,
    dealsClosed: 22,
    winRate: 64.1,
    badge: 'Rising Star',
    trend: '+9.2%'
  }
];

export const INITIAL_REGIONS = [
  {
    id: 'na',
    name: 'North America',
    code: 'NA',
    targetRevenue: 4200000,
    actualRevenue: 4850000,
    growthRate: 28.4,
    activeAccounts: 430,
    topCity: 'San Francisco & New York',
    share: 38.6,
    lat: 37.7749,
    lng: -122.4194,
    color: '#3B82F6' // Electric Blue
  },
  {
    id: 'emea',
    name: 'EMEA',
    code: 'EMEA',
    targetRevenue: 3100000,
    actualRevenue: 3420000,
    growthRate: 22.1,
    activeAccounts: 310,
    topCity: 'London & Frankfurt',
    share: 27.3,
    lat: 51.5074,
    lng: -0.1278,
    color: '#F97316' // Vibrant Orange
  },
  {
    id: 'apac',
    name: 'APAC',
    code: 'APAC',
    targetRevenue: 2400000,
    actualRevenue: 2790000,
    growthRate: 34.6,
    activeAccounts: 265,
    topCity: 'Singapore & Tokyo',
    share: 22.3,
    lat: 1.3521,
    lng: 103.8198,
    color: '#10B981' // Emerald Cyan
  },
  {
    id: 'latam',
    name: 'LATAM',
    code: 'LATAM',
    targetRevenue: 1300000,
    actualRevenue: 1480000,
    growthRate: 19.8,
    activeAccounts: 140,
    topCity: 'São Paulo & Mexico City',
    share: 11.8,
    lat: -23.5505,
    lng: -46.6333,
    color: '#EF4444' // Crimson Red
  }
];

export const REVENUE_TIMELINE = [
  { month: 'Jan 2026', revenue: 820000, target: 800000, forecast: 815000, enterprise: 492000, smb: 246000, starter: 82000 },
  { month: 'Feb 2026', revenue: 865000, target: 840000, forecast: 860000, enterprise: 520000, smb: 258000, starter: 87000 },
  { month: 'Mar 2026', revenue: 910000, target: 880000, forecast: 905000, enterprise: 550000, smb: 270000, starter: 90000 },
  { month: 'Apr 2026', revenue: 975000, target: 930000, forecast: 960000, enterprise: 595000, smb: 285000, starter: 95000 },
  { month: 'May 2026', revenue: 1040000, target: 980000, forecast: 1020000, enterprise: 640000, smb: 300000, starter: 100000 },
  { month: 'Jun 2026', revenue: 1115000, target: 1040000, forecast: 1090000, enterprise: 690000, smb: 320000, starter: 105000 },
  { month: 'Jul 2026', revenue: 1190000, target: 1100000, forecast: 1160000, enterprise: 745000, smb: 335000, starter: 110000 },
  { month: 'Aug 2026', revenue: 1254000, target: 1160000, forecast: 1240000, enterprise: 790000, smb: 350000, starter: 114000 },
  { month: 'Sep 2026 (F)', revenue: null, target: 1220000, forecast: 1310000, enterprise: 830000, smb: 365000, starter: 115000 },
  { month: 'Oct 2026 (F)', revenue: null, target: 1280000, forecast: 1385000, enterprise: 880000, smb: 385000, starter: 120000 },
  { month: 'Nov 2026 (F)', revenue: null, target: 1350000, forecast: 1460000, enterprise: 930000, smb: 405000, starter: 125000 },
  { month: 'Dec 2026 (F)', revenue: null, target: 1420000, forecast: 1540000, enterprise: 985000, smb: 425000, starter: 130000 }
];

export const ACQUISITION_DATA = [
  { month: 'Jan', cac: 1420, ltv: 9400, ltvCacRatio: 6.62, leads: 4800, mql: 2100, sql: 750, won: 142, churn: 2.1 },
  { month: 'Feb', cac: 1380, ltv: 9700, ltvCacRatio: 7.03, leads: 5200, mql: 2300, sql: 820, won: 158, churn: 2.0 },
  { month: 'Mar', cac: 1340, ltv: 10100, ltvCacRatio: 7.54, leads: 5700, mql: 2600, sql: 910, won: 174, churn: 1.9 },
  { month: 'Apr', cac: 1290, ltv: 10600, ltvCacRatio: 8.22, leads: 6100, mql: 2850, sql: 990, won: 192, churn: 1.8 },
  { month: 'May', cac: 1250, ltv: 11200, ltvCacRatio: 8.96, leads: 6600, mql: 3100, sql: 1080, won: 215, churn: 1.7 },
  { month: 'Jun', cac: 1210, ltv: 11800, ltvCacRatio: 9.75, leads: 7200, mql: 3450, sql: 1200, won: 238, churn: 1.6 },
  { month: 'Jul', cac: 1180, ltv: 12300, ltvCacRatio: 10.42, leads: 7800, mql: 3750, sql: 1310, won: 262, churn: 1.5 },
  { month: 'Aug', cac: 1140, ltv: 12900, ltvCacRatio: 11.32, leads: 8400, mql: 4100, sql: 1440, won: 290, churn: 1.4 }
];

export const FUNNEL_STAGES = [
  { stage: 'Visitor Leads', count: 8400, dropoff: '0%', color: '#3B82F6' },
  { stage: 'Marketing Qualified (MQL)', count: 4100, dropoff: '51.2%', color: '#60A5FA' },
  { stage: 'Sales Qualified (SQL)', count: 1440, dropoff: '64.9%', color: '#F97316' },
  { stage: 'Proposal / Demo Sent', count: 680, dropoff: '52.8%', color: '#FB923C' },
  { stage: 'Closed Won Deals', count: 290, dropoff: '57.4%', color: '#10B981' }
];

export const SAMPLE_COMPANIES = [
  { name: 'Apex Dynamics', rep: 'Elena Rostova', region: 'North America', tier: 'Enterprise Suite', amount: 145000, status: 'Won', date: '2026-08-16' },
  { name: 'Quantum Core AI', rep: 'Marcus Vance', region: 'EMEA', tier: 'Enterprise Suite', amount: 220000, status: 'Won', date: '2026-08-15' },
  { name: 'Vortex Global Fin', rep: 'Aria Chen', region: 'APAC', tier: 'Professional Cloud', amount: 89000, status: 'Won', date: '2026-08-15' },
  { name: 'Solaris Healthtech', rep: "Liam O'Connor", region: 'North America', tier: 'Enterprise Suite', amount: 115000, status: 'In Progress', date: '2026-08-14' },
  { name: 'BioSynthetix Bio', rep: 'Sofia Alvarez', region: 'LATAM', tier: 'Starter AI', amount: 42000, status: 'Won', date: '2026-08-13' },
  { name: 'Nordic Cybernetics', rep: 'Marcus Vance', region: 'EMEA', tier: 'Custom Infrastructure', amount: 310000, status: 'Won', date: '2026-08-12' },
  { name: 'HyperScale Data Labs', rep: 'Elena Rostova', region: 'North America', tier: 'Enterprise Suite', amount: 180000, status: 'Won', date: '2026-08-11' },
  { name: 'Nippon Robotics', rep: 'Kenji Takahashi', region: 'APAC', tier: 'Enterprise Suite', amount: 195000, status: 'Won', date: '2026-08-10' },
  { name: 'AeroSpace Next', rep: "Liam O'Connor", region: 'North America', tier: 'Professional Cloud', amount: 76000, status: 'In Progress', date: '2026-08-09' },
  { name: 'OmniChain Logistics', rep: 'Sofia Alvarez', region: 'LATAM', tier: 'Starter AI', amount: 35000, status: 'Won', date: '2026-08-08' },
  { name: 'Krona Financial AG', rep: 'Marcus Vance', region: 'EMEA', tier: 'Enterprise Suite', amount: 160000, status: 'Won', date: '2026-08-07' },
  { name: 'Zenith Retail Media', rep: 'Aria Chen', region: 'APAC', tier: 'Professional Cloud', amount: 94000, status: 'Lead', date: '2026-08-06' },
  { name: 'Astra Cloud Security', rep: 'Elena Rostova', region: 'North America', tier: 'Custom Infrastructure', amount: 260000, status: 'Won', date: '2026-08-05' },
  { name: 'Rio Verde Payments', rep: 'Sofia Alvarez', region: 'LATAM', tier: 'Enterprise Suite', amount: 125000, status: 'Churned', date: '2026-08-04' },
  { name: 'Tokyo Quantum Systems', rep: 'Kenji Takahashi', region: 'APAC', tier: 'Enterprise Suite', amount: 155000, status: 'Won', date: '2026-08-03' },
  { name: 'Atlas Mining & Energy', rep: "Liam O'Connor", region: 'North America', tier: 'Enterprise Suite', amount: 140000, status: 'Won', date: '2026-08-02' },
  { name: 'Geneva BioTech SA', rep: 'Marcus Vance', region: 'EMEA', tier: 'Professional Cloud', amount: 82000, status: 'Won', date: '2026-08-01' },
  { name: 'Aegis Sentinel Inc', rep: 'Elena Rostova', region: 'North America', tier: 'Enterprise Suite', amount: 205000, status: 'Won', date: '2026-07-29' },
  { name: 'Sydney Marine Tech', rep: 'Aria Chen', region: 'APAC', tier: 'Starter AI', amount: 38000, status: 'Won', date: '2026-07-28' },
  { name: 'Andes Telecomm', rep: 'Sofia Alvarez', region: 'LATAM', tier: 'Professional Cloud', amount: 92000, status: 'In Progress', date: '2026-07-27' },
  { name: 'Silicon Edge Compute', rep: 'Elena Rostova', region: 'North America', tier: 'Enterprise Suite', amount: 175000, status: 'Won', date: '2026-07-25' },
  { name: 'Munich Automotive AI', rep: 'Marcus Vance', region: 'EMEA', tier: 'Custom Infrastructure', amount: 340000, status: 'Won', date: '2026-07-22' },
  { name: 'Seoul Semiconductor', rep: 'Kenji Takahashi', region: 'APAC', tier: 'Enterprise Suite', amount: 210000, status: 'Won', date: '2026-07-20' },
  { name: 'Panama Shipping Gateway', rep: 'Sofia Alvarez', region: 'LATAM', tier: 'Starter AI', amount: 48000, status: 'Lead', date: '2026-07-18' }
];

export function generateMockTransactions(count = 50) {
  const transactions = [];
  const tiers = ['Enterprise Suite', 'Professional Cloud', 'Starter AI', 'Custom Infrastructure'];
  const statuses = ['Won', 'In Progress', 'Lead', 'Churned'];
  const reps = INITIAL_SALES_REPS;
  
  for (let i = 0; i < count; i++) {
    const rep = reps[Math.floor(Math.random() * reps.length)];
    const tier = tiers[Math.floor(Math.random() * tiers.length)];
    let dealSize = 0;
    if (tier === 'Custom Infrastructure') dealSize = Math.floor(Math.random() * 200000 + 150000);
    else if (tier === 'Enterprise Suite') dealSize = Math.floor(Math.random() * 120000 + 80000);
    else if (tier === 'Professional Cloud') dealSize = Math.floor(Math.random() * 60000 + 40000);
    else dealSize = Math.floor(Math.random() * 25000 + 15000);

    const randStatusWeight = Math.random();
    const status = randStatusWeight > 0.3 ? 'Won' : (randStatusWeight > 0.15 ? 'In Progress' : (randStatusWeight > 0.05 ? 'Lead' : 'Churned'));
    
    const dayOffset = Math.floor(Math.random() * 60);
    const dateObj = new Date();
    dateObj.setDate(dateObj.getDate() - dayOffset);
    const dateStr = dateObj.toISOString().split('T')[0];

    const sample = SAMPLE_COMPANIES[i % SAMPLE_COMPANIES.length];

    transactions.push({
      id: `trx-${1000 + i}`,
      transactionCode: `TRX-${90000 + i}`,
      company: sample ? `${sample.name} ${i > 20 ? '#' + (i + 1) : ''}` : `Enterprise Client ${i + 1}`,
      customerName: ['Dr. Aris Thorne', 'Claire Dupont', 'Hiroshi Tanaka', 'Victoria Sterling', 'Carlos Mendes', 'Devin Becker'][i % 6],
      repName: rep.name,
      repAvatar: rep.avatar,
      region: rep.region,
      productTier: tier,
      dealSize: dealSize,
      status: status,
      closeDate: dateStr
    });
  }

  return transactions.sort((a, b) => new Date(b.closeDate) - new Date(a.closeDate));
}
