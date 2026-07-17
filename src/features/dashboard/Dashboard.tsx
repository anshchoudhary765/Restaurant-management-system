import React, { useState } from 'react';
import {
  DollarSign, ShoppingCart, Clock, ChefHat, Cloud,
  ShoppingBag, Truck, Users, Smile, Star, RefreshCw,
  UserCheck, AlertTriangle, TrendingUp, TrendingDown,
  Receipt, Package, Calendar, CreditCard, CalendarDays
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import KPICard from '../../components/charts/KPICard';
import {
  dashboardStats, hourlyRevenue, weeklyRevenue, monthlyRevenue,
  popularItems, orderSources, paymentMethods, peakHoursHeatmap,
  activityFeed
} from '../../data/mockDashboard';
import styles from './Dashboard.module.css';

import { useApp } from '../../context/AppContext';

const Dashboard: React.FC = () => {
  const { orders, reservations, reviews } = useApp();
  const [revenueTab, setRevenueTab] = useState<'hourly' | 'weekly' | 'monthly'>('hourly');

  // Compute live stats based on AppContext
  const totalRevenue = orders.filter(o => o.status !== 'cancelled').reduce((sum, o) => sum + o.total, 0);
  const pendingCount = orders.filter(o => o.status === 'pending').length;
  const preparingCount = orders.filter(o => o.status === 'preparing').length;

  const revenueData = {
    hourly: hourlyRevenue,
    weekly: weeklyRevenue,
    monthly: monthlyRevenue,
  };

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const getHeatmapColor = (intensity: number) => {
    if (intensity >= 90) return 'var(--emerald-500)';
    if (intensity >= 70) return 'var(--emerald-600)';
    if (intensity >= 50) return 'var(--emerald-700)';
    if (intensity >= 30) return 'var(--emerald-800)';
    if (intensity >= 15) return 'var(--emerald-900)';
    return 'rgba(16, 185, 129, 0.05)';
  };

  const chartTooltipStyle = {
    backgroundColor: 'var(--bg-card)',
    border: '1px solid var(--border-primary)',
    borderRadius: '8px',
    fontSize: '13px',
    color: 'var(--text-primary)',
  };

  const getFeedIcon = (type: string) => {
    switch (type) {
      case 'order': return <Receipt size={16} />;
      case 'delivery': return <Truck size={16} />;
      case 'inventory': return <AlertTriangle size={16} />;
      case 'kitchen': return <ChefHat size={16} />;
      case 'employee': return <UserCheck size={16} />;
      case 'reservation': return <Calendar size={16} />;
      case 'review': return <Star size={16} />;
      case 'payment': return <CreditCard size={16} />;
      default: return <Receipt size={16} />;
    }
  };

  return (
    <div className={styles.dashboard}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <h1>Dashboard</h1>
          <p className={styles.greeting}>
            Good afternoon, <span className={styles.greetingName}>Vikash</span> — here's what's happening today
          </p>
        </div>
        <div className={styles.headerRight}>
          <div className={styles.dateChip}>
            <CalendarDays size={14} />
            {today}
            <div className={styles.liveDot} />
          </div>
        </div>
      </div>

      {/* KPI Stats */}
      <div className={styles.statsGrid}>
        <KPICard title="Today's Revenue" value={totalRevenue} prefix="₹" format="currency" icon={<DollarSign size={20} />} color="emerald" change={12.5} delay={0} />
        <KPICard title="Today's Orders" value={orders.length} icon={<ShoppingCart size={20} />} color="blue" change={8.2} delay={50} />
        <KPICard title="Pending Orders" value={pendingCount} icon={<Clock size={20} />} color="orange" delay={100} />
        <KPICard title="Kitchen Queue" value={preparingCount} icon={<ChefHat size={20} />} color="purple" delay={150} />
        <KPICard title="Cloud Orders" value={orders.filter(o => o.orderType === 'cloud-kitchen').length} icon={<Cloud size={20} />} color="cyan" change={22} delay={200} />
        <KPICard title="Takeaway" value={orders.filter(o => o.orderType === 'takeaway').length} icon={<ShoppingBag size={20} />} color="yellow" delay={250} />
        <KPICard title="Delivery" value={orders.filter(o => o.orderType === 'delivery').length} icon={<Truck size={20} />} color="blue" change={15} delay={300} />
        <KPICard title="Table Occupancy" value={dashboardStats.tableOccupancy} suffix="%" icon={<Users size={20} />} color="emerald" delay={350} />
        <KPICard title="Satisfaction" value={dashboardStats.customerSatisfaction} suffix="%" icon={<Smile size={20} />} color="emerald" change={3} delay={400} />
        <KPICard title="Avg Rating" value={Number((reviews.reduce((sum, r) => sum + r.rating, 0) / (reviews.length || 1)).toFixed(1))} icon={<Star size={20} />} color="yellow" delay={450} />
        <KPICard title="Repeat Customers" value={dashboardStats.repeatCustomers} suffix="%" icon={<RefreshCw size={20} />} color="purple" change={5} delay={500} />
        <KPICard title="Active Staff" value={dashboardStats.activeStaff} icon={<UserCheck size={20} />} color="cyan" delay={550} />
        <KPICard title="Inventory Alerts" value={dashboardStats.inventoryAlerts} icon={<AlertTriangle size={20} />} color="red" delay={600} />
        <KPICard title="Avg Order Value" value={Math.round(totalRevenue / (orders.length || 1))} prefix="₹" format="currency" icon={<TrendingUp size={20} />} color="emerald" change={6} delay={650} />
      </div>

      {/* Charts Section */}
      <div className={styles.chartsSection}>
        {/* Revenue Chart */}
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h3 className={styles.chartTitle}>Revenue Overview</h3>
            <div className={styles.chartTabs}>
              {(['hourly', 'weekly', 'monthly'] as const).map(tab => (
                <button
                  key={tab}
                  className={`${styles.chartTab} ${revenueTab === tab ? styles.active : ''}`}
                  onClick={() => setRevenueTab(tab)}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={revenueData[revenueTab] as any[]}>
              <defs>
                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-primary)" />
              <XAxis
                dataKey={revenueTab === 'hourly' ? 'hour' : revenueTab === 'weekly' ? 'day' : 'month'}
                tick={{ fill: '#6B7280', fontSize: 12 }}
                axisLine={{ stroke: 'var(--border-primary)' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#6B7280', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `₹${v >= 1000 ? `${(v / 1000).toFixed(0)}K` : v}`}
              />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="var(--primary)"
                strokeWidth={2}
                fill="url(#revenueGradient)"
                dot={false}
                activeDot={{ r: 5, fill: 'var(--primary)', stroke: 'var(--bg-card)', strokeWidth: 2 }}
              />
              {revenueTab === 'monthly' && (
                <Area
                  type="monotone"
                  dataKey="expenses"
                  stroke="#EF4444"
                  strokeWidth={2}
                  fill="rgba(239,68,68,0.05)"
                  dot={false}
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Order Sources Pie */}
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h3 className={styles.chartTitle}>Order Sources</h3>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={orderSources}
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={100}
                paddingAngle={4}
                dataKey="value"
              >
                {orderSources.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} stroke="transparent" />
                ))}
              </Pie>
              <Tooltip contentStyle={chartTooltipStyle} />
              <Legend
                verticalAlign="bottom"
                iconType="circle"
                iconSize={8}
                formatter={(value: string) => (
                  <span style={{ color: '#9CA3AF', fontSize: '12px' }}>{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom Section */}
      <div className={styles.bottomSection}>
        {/* Popular Items */}
        <div className={styles.popularItems}>
          <div className={styles.chartHeader}>
            <h3 className={styles.chartTitle}>Popular Items</h3>
          </div>
          {popularItems.slice(0, 6).map((item, index) => (
            <div key={item.name} className={styles.itemRow}>
              <div className={`${styles.itemRank} ${index < 3 ? styles.top : ''}`}>
                {index + 1}
              </div>
              <div className={styles.itemInfo}>
                <div className={styles.itemName}>{item.name}</div>
                <div className={styles.itemOrders}>{item.orders} orders</div>
              </div>
              <div className={styles.itemRevenue}>₹{(item.revenue / 1000).toFixed(1)}K</div>
              <div className={`${styles.itemTrend} ${item.trend >= 0 ? styles.trendUp : styles.trendDown}`}>
                {item.trend >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                {Math.abs(item.trend)}%
              </div>
            </div>
          ))}
        </div>

        {/* Payment Methods */}
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h3 className={styles.chartTitle}>Payment Methods</h3>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={paymentMethods} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
              <XAxis type="number" tick={{ fill: '#6B7280', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis dataKey="name" type="category" tick={{ fill: '#9CA3AF', fontSize: 12 }} axisLine={false} tickLine={false} width={50} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={24}>
                {paymentMethods.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Activity Feed */}
        <div className={styles.activityFeed}>
          <div className={styles.chartHeader}>
            <h3 className={styles.chartTitle}>Live Activity</h3>
            <div className={styles.liveDot} />
          </div>
          {[
            ...orders.slice(0, 3).map(o => ({
              id: `ord-${o.id}`,
              type: o.orderType === 'delivery' ? 'delivery' : 'order',
              message: `${o.customer.name || 'Customer'} placed ${o.orderNumber} (₹${o.total})`,
              time: 'Recent'
            })),
            ...reservations.slice(0, 3).map(r => ({
              id: `res-${r.id}`,
              type: 'reservation',
              message: `Table booked: ${r.guests} guests at ${r.time}`,
              time: 'Recent'
            })),
            ...reviews.slice(0, 3).map(r => ({
              id: `rev-${r.id}`,
              type: 'review',
              message: `${r.customerName} left ${r.rating}★: "${r.comment.slice(0, 24)}..."`,
              time: 'Recent'
            }))
          ].map((item) => (
            <div key={item.id} className={styles.feedItem}>
              <div className={`${styles.feedIcon} ${styles[item.type]}`}>
                {getFeedIcon(item.type)}
              </div>
              <div className={styles.feedContent}>
                <div className={styles.feedMessage}>{item.message}</div>
                <div className={styles.feedTime}>{item.time}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Heatmap */}
      <div className={styles.chartCard}>
        <div className={styles.chartHeader}>
          <h3 className={styles.chartTitle}>Sales Heatmap — Peak Hours</h3>
        </div>
        <div className={styles.heatmapWrapper}>
          <div className={styles.heatmapGrid}>
            {peakHoursHeatmap.map((dayData) => (
              <React.Fragment key={dayData.day}>
                <div className={styles.heatmapDay}>{dayData.day}</div>
                {dayData.hours.map((intensity, hourIndex) => (
                  <div
                    key={`${dayData.day}-${hourIndex}`}
                    className={styles.heatmapCell}
                    style={{ background: getHeatmapColor(intensity) }}
                    title={`${dayData.day} ${hourIndex}:00 — ${intensity}% capacity`}
                  />
                ))}
              </React.Fragment>
            ))}
            <div className={styles.heatmapHours}>
              <div />
              {Array.from({ length: 24 }, (_, i) => (
                <div key={i} className={styles.heatmapHour}>
                  {i % 3 === 0 ? `${i}` : ''}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
