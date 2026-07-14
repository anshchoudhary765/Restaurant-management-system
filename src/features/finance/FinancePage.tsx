import React, { useState } from 'react';
import { 
  DollarSign, Receipt, CreditCard, ArrowDownRight, ArrowUpRight, 
  TrendingUp, Calendar, Search, Download 
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, Legend 
} from 'recharts';
import { useApp } from '../../context/AppContext';
import styles from './FinancePage.module.css';

const COLORS = ['#E05E2B', '#3B82F6', '#10B981', '#F59E0B'];

const FinancePage: React.FC = () => {
  const { orders } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Compute live aggregates from database orders
  const validOrders = orders.filter(o => o.status !== 'cancelled');
  const totalRevenue = validOrders.reduce((sum, o) => sum + o.total, 0);
  const totalDiscounts = validOrders.reduce((sum, o) => sum + (o.discount || 0), 0);
  const totalTaxes = validOrders.reduce((sum, o) => sum + (o.tax || 0), 0);
  const netProfit = Math.max(0, totalRevenue - totalDiscounts - totalTaxes);

  // Group weekly data for Recharts AreaChart
  const getWeeklyData = () => {
    const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dataMap = weekdays.map(day => ({ name: day, revenue: 0, orders: 0 }));
    
    validOrders.forEach(o => {
      if (o.createdAt) {
        const date = new Date(o.createdAt);
        const dayName = weekdays[date.getDay()];
        const target = dataMap.find(d => d.name === dayName);
        if (target) {
          target.revenue += o.total;
          target.orders += 1;
        }
      }
    });
    return dataMap;
  };

  // Group payment methods for PieChart
  const getPaymentMethodsData = () => {
    const methods: Record<string, number> = {};
    validOrders.forEach(o => {
      const method = o.paymentMethod || 'COD';
      methods[method] = (methods[method] || 0) + o.total;
    });

    return Object.entries(methods).map(([name, value]) => ({ name, value }));
  };

  const chartData = getWeeklyData();
  const paymentData = getPaymentMethodsData();

  // Filter transaction list
  const filteredTransactions = orders.filter(o => {
    const matchesSearch = 
      o.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.customer.name.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = 
      statusFilter === 'all' || 
      (statusFilter === 'paid' && o.paymentStatus === 'paid') ||
      (statusFilter === 'unpaid' && o.paymentStatus === 'unpaid');

    return matchesSearch && matchesStatus;
  });

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Finance Dashboard</h1>
          <p className={styles.subtitle}>Real-time cash flow, profit margins, and sales reconciliations</p>
        </div>
        <button 
          onClick={() => {
            alert('Financial summary CSV export triggered!');
          }} 
          className={styles.exportBtn}
        >
          <Download size={16} />
          <span>Export Summary</span>
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className={styles.kpiGrid}>
        <div className={styles.kpiCard}>
          <div className={styles.kpiHeader}>
            <span className={styles.kpiLabel}>Gross Sales</span>
            <div className={`${styles.kpiIcon} ${styles.blue}`}>
              <DollarSign size={20} />
            </div>
          </div>
          <span className={styles.kpiValue}>₹{totalRevenue.toLocaleString()}</span>
          <div className={styles.kpiTrend}>
            <span className={styles.trendUp}><ArrowUpRight size={14} /> +12.4%</span>
            <span className={styles.trendPeriod}>vs last week</span>
          </div>
        </div>

        <div className={styles.kpiCard}>
          <div className={styles.kpiHeader}>
            <span className={styles.kpiLabel}>Total Discounts</span>
            <div className={`${styles.kpiIcon} ${styles.orange}`}>
              <ArrowDownRight size={20} />
            </div>
          </div>
          <span className={styles.kpiValue}>₹{totalDiscounts.toLocaleString()}</span>
          <div className={styles.kpiTrend}>
            <span className={styles.trendDown}><ArrowDownRight size={14} /> -3.2%</span>
            <span className={styles.trendPeriod}>discounts usage</span>
          </div>
        </div>

        <div className={styles.kpiCard}>
          <div className={styles.kpiHeader}>
            <span className={styles.kpiLabel}>Tax Collected</span>
            <div className={`${styles.kpiIcon} ${styles.purple}`}>
              <Receipt size={20} />
            </div>
          </div>
          <span className={styles.kpiValue}>₹{totalTaxes.toLocaleString()}</span>
          <div className={styles.kpiTrend}>
            <span className={styles.trendUp}><ArrowUpRight size={14} /> +8.1%</span>
            <span className={styles.trendPeriod}>GST (18% inclusive)</span>
          </div>
        </div>

        <div className={styles.kpiCard}>
          <div className={styles.kpiHeader}>
            <span className={styles.kpiLabel}>Net Profit</span>
            <div className={`${styles.kpiIcon} ${styles.emerald}`}>
              <TrendingUp size={20} />
            </div>
          </div>
          <span className={styles.kpiValue}>₹{netProfit.toLocaleString()}</span>
          <div className={styles.kpiTrend}>
            <span className={styles.trendUp}><ArrowUpRight size={14} /> +14.6%</span>
            <span className={styles.trendPeriod}>estimated profit</span>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className={styles.chartsGrid}>
        <div className={styles.chartWrapper}>
          <h3 className={styles.chartTitle}>Weekly Revenue Streams</h3>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-primary)" />
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={11} />
                <YAxis stroke="var(--text-muted)" fontSize={11} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-primary)' }} 
                  labelStyle={{ color: 'var(--text-primary)', fontWeight: 600 }}
                />
                <Area type="monotone" dataKey="revenue" stroke="var(--primary)" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className={styles.chartWrapper}>
          <h3 className={styles.chartTitle}>Payment Method Breakdown</h3>
          <div style={{ width: '100%', height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {paymentData.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No payment data recorded yet</p>
            ) : (
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={paymentData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {paymentData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-primary)' }}
                  />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Transaction Log */}
      <div className={styles.transactionsSection}>
        <div className={styles.tableHeader}>
          <h3 className={styles.tableTitle}>Recent Transaction Journal</h3>
          <div className={styles.tableFilters}>
            <div className={styles.searchBox}>
              <Search size={16} />
              <input 
                type="text" 
                placeholder="Search order or customer..." 
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>
            <select 
              className={styles.filterDropdown}
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              <option value="all">All Payments</option>
              <option value="paid">Paid Only</option>
              <option value="unpaid">Unpaid Only</option>
            </select>
          </div>
        </div>

        <div className={styles.tableContainer}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Order Number</th>
                <th>Customer</th>
                <th>Payment Method</th>
                <th>Status</th>
                <th>Tax</th>
                <th>Discount</th>
                <th>Grand Total</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.map(o => (
                <tr key={o.id}>
                  <td className={styles.orderNum}>{o.orderNumber}</td>
                  <td>{o.customer.name}</td>
                  <td>{o.paymentMethod || 'COD'}</td>
                  <td>
                    <span className={`${styles.statusBadge} ${styles[o.paymentStatus || 'unpaid']}`}>
                      {o.paymentStatus || 'unpaid'}
                    </span>
                  </td>
                  <td>₹{(o.tax || 0).toLocaleString()}</td>
                  <td>₹{(o.discount || 0).toLocaleString()}</td>
                  <td className={styles.orderTotal}>₹{o.total.toLocaleString()}</td>
                </tr>
              ))}
              {filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan={7} className={styles.emptyTable}>No matching transactions found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default FinancePage;
