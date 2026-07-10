// ============================================
// RestaurantOS — Feature Pages Bundle
// Tables, Inventory, Employees, Customers, Reservations, Notifications, Settings
// ============================================
import React, { useState } from 'react';
import {
  UtensilsCrossed, Package, Users, Heart, CalendarDays, Bell, Settings,
  Search, Plus, Filter, Star, Clock, AlertTriangle, TrendingUp, TrendingDown,
  Phone, Mail, Award, MapPin, Edit, Trash2, Eye, Check, X, ChevronRight
} from 'lucide-react';
import { tables as staticTables, inventory, employees, customers, reservations as staticReservations, notifications } from '../../data/mockData';
import { useApp } from '../../context/AppContext';

// ============ SHARED STYLES ============
const pageStyle: React.CSSProperties = { padding: 'var(--space-8)', animation: 'fadeIn var(--duration-slow) var(--ease-out)' };
const cardStyle: React.CSSProperties = { background: 'var(--bg-card)', border: '1px solid var(--border-primary)', borderRadius: 'var(--radius-xl)', padding: 'var(--space-5)', transition: 'all 0.25s cubic-bezier(0.16,1,0.3,1)', cursor: 'default' };
const statCardStyle: React.CSSProperties = { ...cardStyle, display: 'flex', alignItems: 'center', gap: 'var(--space-4)' };
const iconBoxStyle = (color: string): React.CSSProperties => ({ width: 44, height: 44, borderRadius: 'var(--radius-lg)', background: `${color}18`, color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 });
const badgeStyle = (bg: string, color: string): React.CSSProperties => ({ fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '9999px', background: bg, color, textTransform: 'capitalize' as const });

// ============ TABLES ============
export const Tables: React.FC = () => {
  const { tables } = useApp();
  const statusColors: Record<string, string> = { available: 'var(--emerald-500)', occupied: 'var(--blue-500)', reserved: 'var(--purple-500)', cleaning: 'var(--yellow-500)', billing: 'var(--orange-500)' };
  const statusCounts = { available: tables.filter(t => t.status === 'available').length, occupied: tables.filter(t => t.status === 'occupied').length, reserved: tables.filter(t => t.status === 'reserved').length, cleaning: tables.filter(t => t.status === 'cleaning').length, billing: tables.filter(t => t.status === 'billing').length };

  return (
    <div style={pageStyle}>
      <div className="page-header">
        <div><h1 className="page-title">Table Management</h1><p style={{ color: 'var(--text-secondary)', marginTop: 4, fontSize: 'var(--text-base)' }}>Restaurant floor plan and table status</p></div>
      </div>

      {/* Status Summary */}
      <div style={{ display: 'flex', gap: 'var(--space-4)', marginBottom: 'var(--space-6)', flexWrap: 'wrap' }}>
        {Object.entries(statusCounts).map(([status, count]) => (
          <div key={status} style={{ ...statCardStyle, flex: 1, minWidth: 160 }}>
            <div style={{ width: 12, height: 12, borderRadius: '50%', background: statusColors[status], boxShadow: `0 0 8px ${statusColors[status]}40` }} />
            <div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'capitalize' }}>{status}</div>
              <div style={{ fontSize: 'var(--text-2xl)', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>{count}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Floor Plan */}
      <div style={{ ...cardStyle, padding: 'var(--space-6)', minHeight: 500, position: 'relative' }}>
        <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 600, marginBottom: 'var(--space-5)', color: 'var(--text-primary)' }}>Floor Plan</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 'var(--space-4)' }}>
          {tables.map((table, idx) => (
            <div key={table.id} style={{ background: 'var(--bg-primary)', border: `2px solid ${statusColors[table.status]}40`, borderRadius: table.shape === 'round' ? '50%' : table.shape === 'rectangle' ? 'var(--radius-lg)' : 'var(--radius-md)', padding: 'var(--space-4)', textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s', aspectRatio: table.shape === 'rectangle' ? '1.5/1' : '1/1', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative', animation: `fadeInUp var(--duration-slow) var(--ease-out) ${idx * 30}ms both` }}
              onMouseEnter={e => { (e.currentTarget).style.borderColor = statusColors[table.status]; (e.currentTarget).style.transform = 'scale(1.05)'; (e.currentTarget).style.boxShadow = `0 0 16px ${statusColors[table.status]}30`; }}
              onMouseLeave={e => { (e.currentTarget).style.borderColor = `${statusColors[table.status]}40`; (e.currentTarget).style.transform = 'scale(1)'; (e.currentTarget).style.boxShadow = 'none'; }}>
              <div style={{ fontSize: 'var(--text-xl)', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>{table.id}</div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{table.seats} seats</div>
              <div style={{ ...badgeStyle(`${statusColors[table.status]}18`, statusColors[table.status]), marginTop: 4, fontSize: '9px' }}>{table.status}</div>
              {table.guests && <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: 2 }}>{table.guests} guests • {table.duration}m</div>}
              {table.billAmount && <div style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: 'var(--primary)', fontWeight: 700, marginTop: 2 }}>₹{table.billAmount}</div>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ============ INVENTORY ============
export const Inventory: React.FC = () => {
  const statusColors: Record<string, string> = { 'in-stock': 'var(--emerald-500)', 'low-stock': 'var(--orange-500)', 'out-of-stock': 'var(--red-500)', 'expired': 'var(--text-muted)' };
  const stats = {
    total: inventory.length,
    inStock: inventory.filter(i => i.status === 'in-stock').length,
    lowStock: inventory.filter(i => i.status === 'low-stock').length,
    outOfStock: inventory.filter(i => i.status === 'out-of-stock').length,
    expired: inventory.filter(i => i.status === 'expired').length,
    totalValue: inventory.reduce((sum, i) => sum + i.quantity * i.costPerUnit, 0),
  };

  return (
    <div style={pageStyle}>
      <div className="page-header">
        <div><h1 className="page-title">Inventory</h1><p style={{ color: 'var(--text-secondary)', marginTop: 4, fontSize: 'var(--text-base)' }}>Track stock levels, supplies, and expiration</p></div>
        <button style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 'var(--radius-lg)', background: 'var(--primary)', color: 'white', fontWeight: 600, fontSize: 'var(--text-sm)', border: 'none', cursor: 'pointer' }}><Plus size={16} /> Add Item</button>
      </div>

      {/* Stats */}
      <div className="grid-stats" style={{ marginBottom: 'var(--space-6)' }}>
        {[
          { label: 'Total Items', value: stats.total, color: 'var(--blue-400)', icon: <Package size={20} /> },
          { label: 'In Stock', value: stats.inStock, color: 'var(--emerald-400)', icon: <Check size={20} /> },
          { label: 'Low Stock', value: stats.lowStock, color: 'var(--orange-400)', icon: <AlertTriangle size={20} /> },
          { label: 'Out of Stock', value: stats.outOfStock, color: 'var(--red-400)', icon: <X size={20} /> },
          { label: 'Stock Value', value: `₹${(stats.totalValue / 1000).toFixed(0)}K`, color: 'var(--emerald-400)', icon: <TrendingUp size={20} /> },
        ].map(stat => (
          <div key={stat.label} style={statCardStyle}>
            <div style={iconBoxStyle(stat.color)}>{stat.icon}</div>
            <div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{stat.label}</div>
              <div style={{ fontSize: 'var(--text-2xl)', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>{stat.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Inventory Table */}
      <div style={{ ...cardStyle, padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-primary)' }}>
              {['Item', 'Category', 'Quantity', 'Unit', 'Supplier', 'Status', 'Expiry', 'Actions'].map(h => (
                <th key={h} style={{ padding: '14px 16px', textAlign: 'left', fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {inventory.map((item, idx) => {
              const pct = Math.min(100, (item.quantity / item.minQuantity) * 100);
              return (
                <tr key={item.id} style={{ borderBottom: '1px solid var(--border-primary)', animation: `fadeInUp var(--duration-slow) var(--ease-out) ${idx * 50}ms both` }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-card-hover)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                  <td style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 24 }}>{item.image}</span>
                    <span style={{ fontWeight: 500, color: 'var(--text-primary)', fontSize: 'var(--text-sm)' }}>{item.name}</span>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{item.category}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--text-primary)', fontSize: 'var(--text-sm)' }}>{item.quantity}</span>
                      <div style={{ width: 60, height: 4, borderRadius: 9999, background: 'var(--bg-primary)', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${pct}%`, borderRadius: 9999, background: pct > 100 ? 'var(--emerald-500)' : pct > 50 ? 'var(--emerald-500)' : pct > 25 ? 'var(--orange-500)' : 'var(--red-500)', transition: 'width 0.6s' }} />
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>{item.unit}</td>
                  <td style={{ padding: '12px 16px', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{item.supplier}</td>
                  <td style={{ padding: '12px 16px' }}><span style={badgeStyle(`${statusColors[item.status]}18`, statusColors[item.status])}>{item.status}</span></td>
                  <td style={{ padding: '12px 16px', fontSize: 'var(--text-sm)', color: item.status === 'expired' ? 'var(--red-400)' : 'var(--text-muted)' }}>{item.expiryDate || '—'}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button style={{ padding: 4, color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer' }}><Edit size={14} /></button>
                      <button style={{ padding: 4, color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer' }}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ============ EMPLOYEES ============
export const Employees: React.FC = () => {
  const statusColors: Record<string, string> = { active: 'var(--emerald-500)', 'on-break': 'var(--orange-500)', 'off-duty': 'var(--text-muted)', 'on-leave': 'var(--red-500)' };

  return (
    <div style={pageStyle}>
      <div className="page-header">
        <div><h1 className="page-title">Employees</h1><p style={{ color: 'var(--text-secondary)', marginTop: 4, fontSize: 'var(--text-base)' }}>Manage staff, roles, and performance</p></div>
        <button style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 'var(--radius-lg)', background: 'var(--primary)', color: 'white', fontWeight: 600, fontSize: 'var(--text-sm)', border: 'none', cursor: 'pointer' }}><Plus size={16} /> Add Employee</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 'var(--space-5)' }}>
        {employees.map((emp, idx) => (
          <div key={emp.id} style={{ ...cardStyle, animation: `fadeInUp var(--duration-slow) var(--ease-out) ${idx * 60}ms both` }}
            onMouseEnter={e => { (e.currentTarget).style.borderColor = 'var(--border-hover)'; (e.currentTarget).style.transform = 'translateY(-2px)'; }}
            onMouseLeave={e => { (e.currentTarget).style.borderColor = 'var(--border-primary)'; (e.currentTarget).style.transform = 'translateY(0)'; }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-4)' }}>
              <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--bg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, position: 'relative' }}>
                {emp.avatar}
                <div style={{ position: 'absolute', bottom: 0, right: 0, width: 12, height: 12, borderRadius: '50%', background: statusColors[emp.status], border: '2px solid var(--bg-card)', boxShadow: `0 0 6px ${statusColors[emp.status]}60` }} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 'var(--text-base)' }}>{emp.name}</div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ color: 'var(--primary)', fontWeight: 600 }}>{emp.role}</span> • {emp.department}
                </div>
              </div>
              <span style={badgeStyle(`${statusColors[emp.status]}18`, statusColors[emp.status])}>{emp.status}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
              <div><span style={{ display: 'block', marginBottom: 2 }}>Performance</span><div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><div style={{ flex: 1, height: 4, borderRadius: 9999, background: 'var(--bg-primary)', overflow: 'hidden' }}><div style={{ height: '100%', width: `${emp.performance}%`, background: emp.performance > 90 ? 'var(--emerald-500)' : emp.performance > 75 ? 'var(--blue-500)' : 'var(--orange-500)', borderRadius: 9999 }} /></div><span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--text-primary)', fontSize: 'var(--text-sm)' }}>{emp.performance}%</span></div></div>
              <div><span style={{ display: 'block', marginBottom: 2 }}>Attendance</span><div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><div style={{ flex: 1, height: 4, borderRadius: 9999, background: 'var(--bg-primary)', overflow: 'hidden' }}><div style={{ height: '100%', width: `${emp.attendance}%`, background: 'var(--cyan-500)', borderRadius: 9999 }} /></div><span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--text-primary)', fontSize: 'var(--text-sm)' }}>{emp.attendance}%</span></div></div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'var(--space-3)', paddingTop: 'var(--space-3)', borderTop: '1px solid var(--border-primary)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
              <span>{emp.shift}</span>
              <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>₹{(emp.salary / 1000).toFixed(0)}K/mo</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ============ CUSTOMERS ============
export const Customers: React.FC = () => {
  const tierColors: Record<string, string> = { bronze: '#CD7F32', silver: '#C0C0C0', gold: '#FFD700', platinum: '#E5E4E2', diamond: '#B9F2FF' };

  return (
    <div style={pageStyle}>
      <div className="page-header">
        <div><h1 className="page-title">Customers</h1><p style={{ color: 'var(--text-secondary)', marginTop: 4, fontSize: 'var(--text-base)' }}>Customer relationship management & loyalty</p></div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 'var(--space-5)' }}>
        {customers.map((cust, idx) => (
          <div key={cust.id} style={{ ...cardStyle, animation: `fadeInUp var(--duration-slow) var(--ease-out) ${idx * 60}ms both` }}
            onMouseEnter={e => { (e.currentTarget).style.borderColor = 'var(--border-hover)'; (e.currentTarget).style.transform = 'translateY(-2px)'; }}
            onMouseLeave={e => { (e.currentTarget).style.borderColor = 'var(--border-primary)'; (e.currentTarget).style.transform = 'translateY(0)'; }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-4)' }}>
              <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'linear-gradient(135deg, var(--emerald-500), var(--blue-500))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>{cust.avatar}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{cust.name}</div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', display: 'flex', gap: 8 }}><span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><Phone size={10} /> {cust.phone}</span></div>
              </div>
              <span style={{ ...badgeStyle(`${tierColors[cust.membership]}18`, tierColors[cust.membership]), display: 'flex', alignItems: 'center', gap: 4 }}><Award size={10} /> {cust.membership}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-3)', marginBottom: 'var(--space-3)' }}>
              {[
                { label: 'Visits', value: cust.visits },
                { label: 'Lifetime', value: `₹${(cust.lifetimeSpend / 1000).toFixed(0)}K` },
                { label: 'Points', value: cust.loyaltyPoints },
              ].map(stat => (
                <div key={stat.label} style={{ textAlign: 'center', padding: 'var(--space-2)', background: 'var(--bg-primary)', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: 2 }}>{stat.label}</div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, color: 'var(--text-primary)', fontSize: 'var(--text-sm)' }}>{stat.value}</div>
                </div>
              ))}
            </div>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span>Favorites: {cust.favoriteItems.join(', ')}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'var(--space-3)', paddingTop: 'var(--space-3)', borderTop: '1px solid var(--border-primary)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
              <span>Last visit: {cust.lastVisit}</span>
              {cust.birthday && <span>🎂 {cust.birthday}</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ============ RESERVATIONS ============
export const Reservations: React.FC = () => {
  const { reservations } = useApp();
  const statusColors: Record<string, string> = { upcoming: 'var(--blue-500)', seated: 'var(--emerald-500)', completed: 'var(--text-muted)', cancelled: 'var(--red-500)', 'no-show': 'var(--orange-500)' };

  return (
    <div style={pageStyle}>
      <div className="page-header">
        <div><h1 className="page-title">Reservations</h1><p style={{ color: 'var(--text-secondary)', marginTop: 4, fontSize: 'var(--text-base)' }}>Manage bookings and table assignments</p></div>
        <button style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 'var(--radius-lg)', background: 'var(--primary)', color: 'white', fontWeight: 600, fontSize: 'var(--text-sm)', border: 'none', cursor: 'pointer' }}><Plus size={16} /> New Reservation</button>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {reservations.map((res, idx) => (
          <div key={res.id} style={{ ...cardStyle, display: 'flex', alignItems: 'center', gap: 'var(--space-5)', flexWrap: 'wrap', animation: `fadeInUp var(--duration-slow) var(--ease-out) ${idx * 50}ms both` }}
            onMouseEnter={e => { (e.currentTarget).style.borderColor = 'var(--border-hover)'; }}
            onMouseLeave={e => { (e.currentTarget).style.borderColor = 'var(--border-primary)'; }}>
            <div style={{ width: 56, height: 56, borderRadius: 'var(--radius-lg)', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{res.date.split('-')[2]}</div>
              <div style={{ fontSize: 'var(--text-lg)', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>{res.time}</div>
            </div>
            <div style={{ flex: 1, minWidth: 200 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{res.customer.name}</span>
                {res.isVIP && <span style={{ fontSize: '10px', fontWeight: 700, padding: '1px 6px', borderRadius: 9999, background: 'rgba(234,179,8,0.15)', color: 'var(--yellow-400)' }}>VIP</span>}
              </div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 2 }}>
                <Users size={10} style={{ display: 'inline', verticalAlign: 'middle' }} /> {res.guests} guests
                {res.table && <> • Table {res.table}</>}
                {' '}• {res.source}
              </div>
              {res.notes && <div style={{ fontSize: 'var(--text-xs)', color: 'var(--orange-400)', marginTop: 4 }}>📝 {res.notes}</div>}
            </div>
            <span style={badgeStyle(`${statusColors[res.status]}18`, statusColors[res.status])}>{res.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// ============ NOTIFICATIONS ============
export const Notifications: React.FC = () => {
  const typeIcons: Record<string, React.ReactNode> = { kitchen: <Clock size={16} />, inventory: <Package size={16} />, payment: <TrendingUp size={16} />, reservation: <CalendarDays size={16} />, review: <Star size={16} />, staff: <Users size={16} />, order: <UtensilsCrossed size={16} />, system: <Settings size={16} /> };
  const typeColors: Record<string, string> = { kitchen: 'var(--purple-400)', inventory: 'var(--orange-400)', payment: 'var(--emerald-400)', reservation: 'var(--blue-400)', review: 'var(--yellow-400)', staff: 'var(--cyan-400)', order: 'var(--emerald-400)', system: 'var(--text-muted)' };
  const priorityColors: Record<string, string> = { low: 'var(--text-muted)', medium: 'var(--blue-400)', high: 'var(--orange-400)', critical: 'var(--red-400)' };

  return (
    <div style={pageStyle}>
      <div className="page-header">
        <div><h1 className="page-title">Notifications</h1><p style={{ color: 'var(--text-secondary)', marginTop: 4, fontSize: 'var(--text-base)' }}>Stay updated on all restaurant activities</p></div>
        <button style={{ padding: '8px 16px', borderRadius: 'var(--radius-md)', background: 'var(--glass-bg)', border: '1px solid var(--border-primary)', color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', cursor: 'pointer' }}>Mark All Read</button>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
        {notifications.map((n, idx) => (
          <div key={n.id} style={{ ...cardStyle, display: 'flex', alignItems: 'center', gap: 'var(--space-4)', opacity: n.read ? 0.6 : 1, borderLeft: n.read ? undefined : `3px solid ${priorityColors[n.priority]}`, animation: `fadeInUp var(--duration-slow) var(--ease-out) ${idx * 40}ms both` }}>
            <div style={iconBoxStyle(typeColors[n.type])}>{typeIcons[n.type]}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 'var(--text-sm)' }}>{n.title}</div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: 2 }}>{n.message}</div>
            </div>
            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{n.time}</div>
              <span style={{ ...badgeStyle(`${priorityColors[n.priority]}18`, priorityColors[n.priority]), marginTop: 4, display: 'inline-block' }}>{n.priority}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ============ SETTINGS ============
export const SettingsPage: React.FC = () => {
  const settingSections = [
    { title: 'Restaurant Profile', desc: 'Name, logo, address, and business details', icon: <MapPin size={20} /> },
    { title: 'Business Hours', desc: 'Operating hours for each day of the week', icon: <Clock size={20} /> },
    { title: 'Taxes & GST', desc: 'Configure tax rates and GST settings', icon: <TrendingUp size={20} /> },
    { title: 'Printers', desc: 'Kitchen printers, receipt printers, and labels', icon: <Settings size={20} /> },
    { title: 'Kitchen Display', desc: 'KDS layout, timers, and notifications', icon: <UtensilsCrossed size={20} /> },
    { title: 'POS Settings', desc: 'Payment methods, tips, and rounding', icon: <UtensilsCrossed size={20} /> },
    { title: 'Themes', desc: 'Customize appearance and branding', icon: <Eye size={20} /> },
    { title: 'Notifications', desc: 'Alert preferences and channels', icon: <Bell size={20} /> },
    { title: 'API Integrations', desc: 'Swiggy, Zomato, payment gateways', icon: <ChevronRight size={20} /> },
    { title: 'User Roles', desc: 'Permissions and access control', icon: <Users size={20} /> },
    { title: 'Backup', desc: 'Automatic backups and data export', icon: <Package size={20} /> },
  ];

  return (
    <div style={pageStyle}>
      <div className="page-header">
        <div><h1 className="page-title">Settings</h1><p style={{ color: 'var(--text-secondary)', marginTop: 4, fontSize: 'var(--text-base)' }}>Configure your restaurant system</p></div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 'var(--space-4)' }}>
        {settingSections.map((section, idx) => (
          <div key={section.title} style={{ ...cardStyle, display: 'flex', alignItems: 'center', gap: 'var(--space-4)', cursor: 'pointer', animation: `fadeInUp var(--duration-slow) var(--ease-out) ${idx * 40}ms both` }}
            onMouseEnter={e => { (e.currentTarget).style.borderColor = 'var(--border-hover)'; (e.currentTarget).style.transform = 'translateY(-1px)'; }}
            onMouseLeave={e => { (e.currentTarget).style.borderColor = 'var(--border-primary)'; (e.currentTarget).style.transform = 'translateY(0)'; }}>
            <div style={iconBoxStyle('var(--primary)')}>{section.icon}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 'var(--text-sm)' }}>{section.title}</div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 2 }}>{section.desc}</div>
            </div>
            <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />
          </div>
        ))}
      </div>
    </div>
  );
};
