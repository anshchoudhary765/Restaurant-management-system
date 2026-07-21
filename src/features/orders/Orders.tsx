import React, { useState } from 'react';
import {
  ShoppingCart, Clock, CheckCircle, XCircle, AlertCircle,
  RefreshCw, Calendar, Filter, Grid3X3, List, Search,
  Phone, Printer, Edit, ChefHat, Eye, MoreVertical, Timer
} from 'lucide-react';
import { orders, Order, OrderStatus } from '../../data/mockOrders';
import styles from './Orders.module.css'; // terracotta theme v2

const statusTabs: { key: OrderStatus | 'all'; label: string; icon: React.ReactNode }[] = [
  { key: 'all', label: 'All Orders', icon: <ShoppingCart size={16} /> },
  { key: 'pending', label: 'Pending', icon: <Clock size={16} /> },
  { key: 'accepted', label: 'Accepted', icon: <CheckCircle size={16} /> },
  { key: 'preparing', label: 'Preparing', icon: <ChefHat size={16} /> },
  { key: 'ready', label: 'Ready', icon: <AlertCircle size={16} /> },
  { key: 'completed', label: 'Completed', icon: <CheckCircle size={16} /> },
  { key: 'cancelled', label: 'Cancelled', icon: <XCircle size={16} /> },
  { key: 'refunded', label: 'Refunded', icon: <RefreshCw size={16} /> },
  { key: 'scheduled', label: 'Scheduled', icon: <Calendar size={16} /> },
];

const getStatusColor = (status: OrderStatus): string => {
  const map: Record<OrderStatus, string> = {
    pending: 'var(--orange-500)',
    accepted: 'var(--blue-500)',
    preparing: 'var(--purple-500)',
    ready: 'var(--emerald-500)',
    completed: 'var(--emerald-600)',
    cancelled: 'var(--red-500)',
    refunded: 'var(--text-muted)',
    scheduled: 'var(--cyan-500)',
  };
  return map[status];
};

const getTypeColor = (type: string): string => {
  const map: Record<string, string> = {
    'dine-in': 'var(--emerald-500)',
    'takeaway': 'var(--orange-500)',
    'delivery': 'var(--blue-500)',
    'cloud-kitchen': 'var(--purple-500)',
  };
  return map[type] || 'var(--text-muted)';
};

import { useApp } from '../../context/AppContext';
import { supabase } from '../../lib/supabaseClient';

const Orders: React.FC = () => {
  const { orders, updateOrderStatus } = useApp();
  const [activeTab, setActiveTab] = useState<OrderStatus | 'all'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState('');

  // Customer Profile states
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [customerProfile, setCustomerProfile] = useState<any>(null);
  const [loadingProfile, setLoadingProfile] = useState(false);

  const handleCustomerClick = async (customerId: string | undefined) => {
    if (!customerId) return;
    
    setSelectedCustomerId(customerId);
    setLoadingProfile(true);
    setCustomerProfile(null);
    
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', customerId)
        .single();
      
      if (data) {
        setCustomerProfile(data);
      } else {
        setCustomerProfile({ error: 'Customer details not found in database.' });
      }
    } catch (e) {
      setCustomerProfile({ error: 'Failed to fetch customer profile details.' });
    } finally {
      setLoadingProfile(false);
    }
  };

  const filtered = orders.filter(order => {
    if (activeTab !== 'all' && order.status !== activeTab) return false;
    if (search) {
      const q = search.toLowerCase();
      return order.orderNumber.includes(q) || 
             order.customer.name.toLowerCase().includes(q) ||
             order.id.toLowerCase().includes(q);
    }
    return true;
  });

  const getTabCount = (key: string) => {
    if (key === 'all') return orders.length;
    return orders.filter(o => o.status === key).length;
  };

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Orders</h1>
          <p className={styles.subtitle}>Manage and track all orders in real-time</p>
        </div>
        <div className={styles.headerActions}>
          <div className={styles.searchBox}>
            <Search size={16} />
            <input
              placeholder="Search orders..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <button className={styles.filterBtn}>
            <Filter size={16} /> Filters
          </button>
          <div className={styles.viewToggle}>
            <button className={`${styles.viewBtn} ${viewMode === 'grid' ? styles.activeView : ''}`} onClick={() => setViewMode('grid')}><Grid3X3 size={16} /></button>
            <button className={`${styles.viewBtn} ${viewMode === 'list' ? styles.activeView : ''}`} onClick={() => setViewMode('list')}><List size={16} /></button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className={styles.tabs}>
        {statusTabs.map(tab => (
          <button
            key={tab.key}
            className={`${styles.tab} ${activeTab === tab.key ? styles.tabActive : ''}`}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.icon}
            {tab.label}
            <span className={styles.tabCount}>{getTabCount(tab.key)}</span>
          </button>
        ))}
      </div>

      {/* Order Cards */}
      <div className={viewMode === 'grid' ? styles.grid : styles.list}>
        {filtered.map((order, idx) => (
          <div key={order.id} className={styles.card} style={{ animationDelay: `${idx * 50}ms` }}>
            {/* Card Header */}
            <div className={styles.cardHeader}>
              <div className={styles.cardOrderNum}>
                <span className={styles.orderHash}>{order.orderNumber}</span>
                <span className={styles.statusBadge} style={{ background: `${getStatusColor(order.status)}20`, color: getStatusColor(order.status) }}>
                  {order.status}
                </span>
              </div>
              <button className={styles.moreBtn}><MoreVertical size={16} /></button>
            </div>

            {/* Customer */}
            <div 
              className={styles.cardCustomer} 
              style={{ cursor: order.customer_id ? 'pointer' : 'default' }}
              onClick={() => order.customer_id && handleCustomerClick(order.customer_id)}
              title={order.customer_id ? "View Customer Details" : ""}
            >
              <div className={styles.customerAvatar}>{order.customer.name.charAt(0)}</div>
              <div>
                <div className={styles.customerName} style={{ textDecoration: order.customer_id ? 'underline' : 'none' }}>{order.customer.name}</div>
                <div className={styles.cardMeta}>
                  <span className={styles.typeBadge} style={{ color: getTypeColor(order.orderType) }}>
                    {order.orderType}
                  </span>
                  {order.table && <span>• Table {order.table}</span>}
                  {order.deliveryPartner && <span>• {order.deliveryPartner}</span>}
                </div>
              </div>
            </div>

            {/* Items */}
            <div className={styles.cardItems}>
              {order.items.map((item, i) => (
                <div key={i} className={styles.itemLine}>
                  <span className={styles.itemQty}>{item.quantity}×</span>
                  <span className={styles.itemName}>{item.name}</span>
                  <span className={styles.itemPrice}>₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>

            {/* Payment & Notes */}
            <div className={styles.cardPaymentInfo}>
              <div className={styles.paymentRow}>
                <span>Payment: <strong className={styles.paymentMethod}>{order.paymentMethod || 'COD'}</strong></span>
                <span className={`${styles.paymentStatus} ${styles[order.paymentStatus || 'unpaid']}`}>
                  {order.paymentStatus || 'unpaid'}
                </span>
              </div>
              {order.notes && (
                <div className={styles.cardNotes}>
                  {order.notes}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className={styles.cardFooter}>
              <div className={styles.cardTotal}>
                <span className={styles.totalLabel}>Total</span>
                <span className={styles.totalValue}>₹{(order.total || 0).toLocaleString()}</span>
              </div>
              <div className={styles.cardActions}>
                {order.status === 'pending' && (
                  <>
                    <button className={styles.acceptBtn} onClick={() => updateOrderStatus(order.id, 'preparing')}>Accept</button>
                    <button className={styles.rejectBtn} onClick={() => updateOrderStatus(order.id, 'cancelled')}>Reject</button>
                  </>
                )}
                {order.status === 'preparing' && (
                  <button className={styles.readyBtn} onClick={() => updateOrderStatus(order.id, 'ready')}>Mark Ready</button>
                )}
                {order.status === 'ready' && (
                  <button className={styles.completeBtn} onClick={() => updateOrderStatus(order.id, 'completed')}>Complete</button>
                )}
                {order.estimatedTime > 0 && (
                  <div className={styles.timer}>
                    <Timer size={12} />
                    {order.estimatedTime}m
                  </div>
                )}
              </div>
            </div>

            {/* Priority */}
            {order.priority !== 'normal' && (
              <div className={`${styles.priorityBadge} ${styles[order.priority]}`}>
                {order.priority}
              </div>
            )}
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className={styles.empty}>
          <ShoppingCart size={48} strokeWidth={1} />
          <h3>No orders found</h3>
          <p>Try adjusting your filters or search query</p>
        </div>
      )}
      {/* Customer details modal */}
      {selectedCustomerId && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.4)',
          backdropFilter: 'blur(4px)',
          zIndex: 9999,
          display: 'grid',
          placeItems: 'center',
          padding: '16px'
        }} onClick={() => setSelectedCustomerId(null)}>
          <div style={{
            width: '100%',
            maxWidth: '400px',
            background: 'var(--bg-card)',
            border: '1px solid var(--border-primary)',
            borderRadius: '16px',
            padding: '24px',
            boxShadow: 'var(--shadow-xl)',
            animation: 'scaleIn 200ms ease-out'
          }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid var(--border-primary)', paddingBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold', color: 'var(--text-primary)' }}>Customer Profile Details</h3>
              <button 
                onClick={() => setSelectedCustomerId(null)} 
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px', color: 'var(--text-muted)' }}
              >
                ✕
              </button>
            </div>
            {loadingProfile ? (
              <div style={{ textAlign: 'center', padding: '24px' }}>Loading profile data...</div>
            ) : customerProfile?.error ? (
              <div style={{ color: 'var(--red-500)', fontSize: '14px', textAlign: 'center', padding: '12px 0' }}>{customerProfile.error}</div>
            ) : customerProfile ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                  <div style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '50%',
                    background: 'var(--primary)',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 'bold',
                    fontSize: '18px'
                  }}>
                    {customerProfile.name ? customerProfile.name.charAt(0).toUpperCase() : '?'}
                  </div>
                  <div>
                    <h4 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold' }}>{customerProfile.name}</h4>
                    <span style={{
                      display: 'inline-block',
                      marginTop: '4px',
                      padding: '2px 8px',
                      borderRadius: '9999px',
                      fontSize: '11px',
                      fontWeight: 'bold',
                      background: 'var(--primary-subtle)',
                      color: 'var(--primary)'
                    }}>
                      {customerProfile.membership ? customerProfile.membership.toUpperCase() : 'BRONZE'} Membership
                    </span>
                  </div>
                </div>
                
                <div style={{ borderTop: '1px solid var(--border-primary)', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
                  <div><strong>Email:</strong> {customerProfile.email}</div>
                  <div><strong>Phone:</strong> {customerProfile.phone || 'Not provided'}</div>
                  <div><strong>Loyalty Points:</strong> {customerProfile.loyalty_points || 0} pts</div>
                  <div><strong>Lifetime Spend:</strong> ₹{Number(customerProfile.lifetime_spend || 0).toLocaleString()}</div>
                  <div><strong>Registered:</strong> {customerProfile.created_at ? new Date(customerProfile.created_at).toLocaleDateString() : '-'}</div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
