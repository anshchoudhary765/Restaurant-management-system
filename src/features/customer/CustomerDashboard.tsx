import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, ShoppingBag, Calendar, List, Star, Eye } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import styles from './CustomerDashboard.module.css';

const CustomerDashboard: React.FC = () => {
  const { orders, reservations, userProfile, currentUser } = useApp();
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  const userOrders = orders.filter(o => o.customer.name === userProfile.name || (currentUser && o.customer_id === currentUser.id));
  const userReservations = reservations.filter(r => r.customer.name === userProfile.name);

  // Compute loyalty targets
  const pointsTarget = userProfile.membership === 'bronze' ? 500 :
                       userProfile.membership === 'silver' ? 1500 :
                       userProfile.membership === 'gold' ? 3000 :
                       userProfile.membership === 'platinum' ? 5000 : 10000;
  const progressPercent = Math.min(100, (userProfile.loyaltyPoints / pointsTarget) * 100);

  const getStatusBg = (status: string) => {
    switch (status) {
      case 'completed': return 'rgba(16, 185, 129, 0.1)';
      case 'preparing': return 'rgba(139, 92, 246, 0.1)';
      case 'ready': return 'rgba(16, 185, 129, 0.15)';
      case 'pending': return 'rgba(245, 158, 11, 0.1)';
      case 'upcoming': return 'rgba(59, 130, 246, 0.1)';
      default: return 'var(--glass-bg)';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'var(--emerald-400)';
      case 'preparing': return 'var(--purple-400)';
      case 'ready': return 'var(--emerald-400)';
      case 'pending': return 'var(--orange-400)';
      case 'upcoming': return 'var(--blue-400)';
      default: return 'var(--text-secondary)';
    }
  };

  return (
    <div className={styles.page}>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Dashboard</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px', fontSize: 'var(--text-base)' }}>Manage orders, reservations, and rewards club benefits</p>
        </div>
      </div>

      {/* Profile Card */}
      <div className={styles.profileCard}>
        <div className={styles.avatar}>🧑‍💻</div>
        <div className={styles.profileDetails}>
          <div className={styles.profileName}>{userProfile.name}</div>
          <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: '2px' }}>{userProfile.email} • {userProfile.phone}</div>
          <span className={`${styles.membershipBadge} ${styles[userProfile.membership]}`}>
            👑 {userProfile.membership} Club Member
          </span>
        </div>

        {/* Loyalty progress */}
        <div className={styles.pointsMeter}>
          <div className={styles.meterHeader}>
            <span>Loyalty Reward Points</span>
            <strong>{userProfile.loyaltyPoints} / {pointsTarget}</strong>
          </div>
          <div className={styles.meterBar}>
            <div className={styles.meterFill} style={{ width: `${progressPercent}%` }} />
          </div>
          <div style={{ fontSize: '10px', color: 'var(--text-muted)', textAlign: 'right' }}>
            {pointsTarget - userProfile.loyaltyPoints} points to next tier
          </div>
        </div>
      </div>

      {/* Lists Grid */}
      <div className={styles.grid}>
        {/* Reservation History */}
        <div className={styles.panel}>
          <h3 className={styles.panelTitle}>
            <Calendar size={16} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 8, color: 'var(--primary)' }} /> My Bookings
          </h3>
          <div className={styles.list}>
            {userReservations.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', textAlign: 'center', paddingTop: '40px', fontSize: 'var(--text-sm)' }}>
                No reservations found. <Link to="/reservations" style={{ color: 'var(--primary)' }}>Book one now</Link>
              </div>
            ) : (
              userReservations.map(res => (
                <div key={res.id} className={styles.item}>
                  <div className={styles.itemMeta}>
                    <span className={styles.itemMain}>{res.date} • {res.time}</span>
                    <span className={styles.itemSub}>{res.guests} people {res.table ? `• Table T-${res.table}` : ''}</span>
                  </div>
                  <span
                    className={styles.itemStatus}
                    style={{ background: getStatusBg(res.status), color: getStatusColor(res.status) }}
                  >
                    {res.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Order History */}
        <div className={styles.panel}>
          <h3 className={styles.panelTitle}>
            <ShoppingBag size={16} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 8, color: 'var(--primary)' }} /> Order History
          </h3>
          <div className={styles.list}>
            {userOrders.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', textAlign: 'center', paddingTop: '40px', fontSize: 'var(--text-sm)' }}>
                No orders placed yet. <Link to="/menu" style={{ color: 'var(--primary)' }}>Browse Menu</Link>
              </div>
            ) : (
              userOrders.map(order => {
                const isExpanded = expandedOrderId === order.id;
                return (
                  <div key={order.id} className={styles.itemWrapper}>
                    <div className={styles.item}>
                      <div className={styles.itemMeta}>
                        <span className={styles.itemMain}>{order.orderNumber}</span>
                        <span className={styles.itemSub}>{order.items.length} items • ₹{order.total}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button
                          onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                          className={styles.detailToggleBtn}
                        >
                          {isExpanded ? 'Hide Details' : 'Show Details'}
                        </button>
                        <Link
                          to={`/track/${order.id}`}
                          style={{ padding: '6px', background: 'var(--glass-bg)', borderRadius: '6px', display: 'flex', color: 'var(--text-muted)' }}
                          title="View tracking"
                        >
                          <Eye size={14} />
                        </Link>
                        <span
                          className={styles.itemStatus}
                          style={{ background: getStatusBg(order.status), color: getStatusColor(order.status) }}
                        >
                          {order.status}
                        </span>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className={styles.orderDetails}>
                        <div className={styles.detailsHeader}>Dishes Ordered:</div>
                        <div className={styles.itemsList}>
                          {order.items.map((it, idx) => (
                            <div key={idx} className={styles.detailItem}>
                              <span className={styles.detailItemQtyName}>{it.quantity}x {it.name}</span>
                              <span className={styles.detailItemPrice}>₹{it.price * it.quantity}</span>
                            </div>
                          ))}
                        </div>
                        <div className={styles.detailFooter}>
                          {order.notes && (
                            <div className={styles.detailNotes}>
                              <strong>Notes:</strong> {order.notes}
                            </div>
                          )}
                          <div className={styles.detailRow}>
                            <span>Service Type:</span>
                            <span className={styles.capitalized}>{order.orderType}</span>
                          </div>
                          <div className={styles.detailRow}>
                            <span>Payment Status:</span>
                            <span className={styles.capitalized}>{order.paymentStatus} ({order.paymentMethod})</span>
                          </div>
                          <div className={styles.detailRow}>
                            <span>Order Date:</span>
                            <span>{new Date(order.createdAt).toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerDashboard;
