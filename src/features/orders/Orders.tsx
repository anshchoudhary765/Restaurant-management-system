import React, { useState } from 'react';
import {
  ShoppingCart, Clock, CheckCircle, XCircle, AlertCircle,
  RefreshCw, Calendar, Filter, Grid3X3, List, Search,
  Phone, Printer, Edit, ChefHat, Eye, MoreVertical, Timer
} from 'lucide-react';
import { orders, Order, OrderStatus } from '../../data/mockOrders';
import styles from './Orders.module.css';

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

const Orders: React.FC = () => {
  const { orders, updateOrderStatus } = useApp();
  const [activeTab, setActiveTab] = useState<OrderStatus | 'all'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState('');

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
            <div className={styles.cardCustomer}>
              <div className={styles.customerAvatar}>{order.customer.name.charAt(0)}</div>
              <div>
                <div className={styles.customerName}>{order.customer.name}</div>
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
            <div className={styles.cardPaymentInfo} style={{ padding: '0 16px', fontSize: '12px', color: 'var(--text-secondary)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span>Payment: <strong>{order.paymentMethod || 'N/A'}</strong></span>
                <span style={{ color: order.paymentStatus === 'paid' ? 'var(--emerald-600)' : 'var(--orange-500)', fontWeight: 600 }}>
                  {order.paymentStatus?.toUpperCase() || 'UNPAID'}
                </span>
              </div>
              {order.notes && (
                <div style={{ background: 'var(--bg-secondary)', padding: '8px', borderRadius: '6px', marginTop: '8px', fontStyle: 'italic', fontSize: '11px' }}>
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
    </div>
  );
};

export default Orders;
