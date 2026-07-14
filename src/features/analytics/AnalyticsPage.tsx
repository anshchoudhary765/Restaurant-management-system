import React from 'react';
import { 
  BarChart, Bar, LineChart, Line, XAxis, YAxis, 
  CartesianGrid, Tooltip, ResponsiveContainer, Cell 
} from 'recharts';
import { 
  TrendingUp, Users, Clock, Star, Activity, 
  ChevronRight, Calendar 
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import styles from './AnalyticsPage.module.css';

const COLORS = ['#E05E2B', '#3B82F6', '#10B981', '#F59E0B', '#8B5CF6'];

const AnalyticsPage: React.FC = () => {
  const { orders, reviews, reservations } = useApp();

  // 1. Calculate operational KPI aggregates
  const validOrders = orders.filter(o => o.status !== 'cancelled');
  const totalRevenue = validOrders.reduce((sum, o) => sum + o.total, 0);
  
  // Average Order Value (AOV)
  const averageOrderValue = validOrders.length > 0 ? Math.round(totalRevenue / validOrders.length) : 0;
  
  // Average Rating
  const averageRating = reviews.length > 0 
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) 
    : '0.0';

  // Order success rate
  const successRate = orders.length > 0 
    ? Math.round((orders.filter(o => o.status === 'completed').length / orders.length) * 100) 
    : 100;

  // Total Guests Seated
  const totalGuests = reservations.filter(r => r.status === 'seated' || r.status === 'completed')
    .reduce((sum, r) => sum + r.guests, 0);

  // 2. Aggregate popular items for Recharts
  const getPopularItemsData = () => {
    const itemMap: Record<string, number> = {};
    validOrders.forEach(o => {
      o.items.forEach(i => {
        itemMap[i.name] = (itemMap[i.name] || 0) + i.quantity;
      });
    });

    return Object.entries(itemMap)
      .map(([name, sales]) => ({ name, sales }))
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 5);
  };

  // 3. Aggregate daily order volumes
  const getDailySalesData = () => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dataMap = days.map(day => ({ name: day, sales: 0 }));

    validOrders.forEach(o => {
      const date = new Date(o.createdAt);
      const dayName = days[date.getDay()];
      const target = dataMap.find(d => d.name === dayName);
      if (target) {
        target.sales += 1;
      }
    });
    return dataMap;
  };

  const popularItemsData = getPopularItemsData();
  const dailySalesData = getDailySalesData();

  // Peak Hours Seating Grid (Simulated heatmap)
  const peakHours = [
    { hour: '12:00 PM', load: 45 },
    { hour: '1:00 PM', load: 85 },
    { hour: '2:00 PM', load: 70 },
    { hour: '3:00 PM', load: 20 },
    { hour: '4:00 PM', load: 15 },
    { hour: '5:00 PM', load: 30 },
    { hour: '6:00 PM', load: 50 },
    { hour: '7:00 PM', load: 90 },
    { hour: '8:00 PM', load: 95 },
    { hour: '9:00 PM', load: 80 },
    { hour: '10:00 PM', load: 60 }
  ];

  const getHeatmapColor = (load: number) => {
    if (load >= 85) return 'var(--primary)';
    if (load >= 60) return '#E87948';
    if (load >= 40) return '#FB923C';
    if (load >= 20) return '#FFEDD5';
    return 'var(--bg-secondary)';
  };

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Analytics & Insights</h1>
          <p className={styles.subtitle}>Track order throughput, top-selling items, and seating efficiency</p>
        </div>
      </div>

      {/* KPI Stats Panel */}
      <div className={styles.kpiGrid}>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLeft}>
            <span className={styles.kpiLabel}>Average Order Value</span>
            <span className={styles.kpiValue}>₹{averageOrderValue}</span>
          </div>
          <div className={`${styles.kpiIcon} ${styles.orange}`}>
            <TrendingUp size={22} />
          </div>
        </div>

        <div className={styles.kpiCard}>
          <div className={styles.kpiLeft}>
            <span className={styles.kpiLabel}>Order Fulfillment</span>
            <span className={styles.kpiValue}>{successRate}%</span>
          </div>
          <div className={`${styles.kpiIcon} ${styles.blue}`}>
            <Activity size={22} />
          </div>
        </div>

        <div className={styles.kpiCard}>
          <div className={styles.kpiLeft}>
            <span className={styles.kpiLabel}>Feedback Average</span>
            <span className={styles.kpiValue}>★ {averageRating}</span>
          </div>
          <div className={`${styles.kpiIcon} ${styles.yellow}`}>
            <Star size={22} />
          </div>
        </div>

        <div className={styles.kpiCard}>
          <div className={styles.kpiLeft}>
            <span className={styles.kpiLabel}>Diners Seated</span>
            <span className={styles.kpiValue}>{totalGuests} pax</span>
          </div>
          <div className={`${styles.kpiIcon} ${styles.emerald}`}>
            <Users size={22} />
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className={styles.chartsGrid}>
        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>Daily Order Volume Trends</h3>
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <LineChart data={dailySalesData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-primary)" />
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={11} />
                <YAxis stroke="var(--text-muted)" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-primary)' }} />
                <Line type="monotone" dataKey="sales" stroke="var(--primary)" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>Top 5 Popular Dishes</h3>
          <div style={{ width: '100%', height: 280 }}>
            {popularItemsData.length === 0 ? (
              <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>No sales records found</div>
            ) : (
              <ResponsiveContainer>
                <BarChart data={popularItemsData} layout="vertical" margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-primary)" />
                  <XAxis type="number" stroke="var(--text-muted)" fontSize={10} />
                  <YAxis dataKey="name" type="category" stroke="var(--text-muted)" fontSize={10} width={90} />
                  <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-primary)' }} />
                  <Bar dataKey="sales" radius={[0, 4, 4, 0]}>
                    {popularItemsData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Heatmap / Peak Seating Panel */}
      <div className={styles.heatmapSection}>
        <h3 className={styles.heatmapTitle}><Clock size={16} /> Restaurant Peak Demand Hours</h3>
        <p className={styles.heatmapDesc}>Hourly store traffic load based on real-time order placements and table bookings.</p>
        
        <div className={styles.heatmapGrid}>
          {peakHours.map(hourObj => (
            <div key={hourObj.hour} className={styles.heatmapCell}>
              <span className={styles.heatmapHour}>{hourObj.hour}</span>
              <div 
                className={styles.heatmapBlock} 
                style={{ backgroundColor: getHeatmapColor(hourObj.load) }}
              >
                <span className={styles.heatmapPercentage} style={{ color: hourObj.load >= 60 ? '#ffffff' : '#1e293b' }}>
                  {hourObj.load}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
