import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, ShoppingCart, ChefHat, Cloud, Monitor,
  UtensilsCrossed, CalendarDays, BookOpen, Package, Truck,
  Users, Clock, Heart, Award, DollarSign, BarChart3,
  TrendingUp, Megaphone, Bike, Building2, Star,
  Bell, Settings, HelpCircle, LogOut, ChevronsLeft
} from 'lucide-react';
import styles from './Sidebar.module.css';
import { useApp } from '../../context/AppContext';

type Role = 'admin' | 'manager' | 'kitchen_staff';

interface NavItemData {
  path: string;
  label: string;
  icon: React.ReactNode;
  badge?: number;
  roles?: Role[]; // if undefined = all roles can see it
}

interface NavSection {
  title: string;
  items: NavItemData[];
  roles?: Role[]; // if undefined = all roles can see it
}

const navSections: NavSection[] = [
  {
    title: 'Overview',
    roles: ['admin', 'manager'],
    items: [
      { path: '/admin', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    ],
  },
  {
    title: 'Operations',
    items: [
      { path: '/admin/orders', label: 'Orders', icon: <ShoppingCart size={20} />, badge: 12 },
      { path: '/admin/kitchen', label: 'Kitchen Display', icon: <ChefHat size={20} />, badge: 8 },
      { path: '/admin/cloud-kitchen', label: 'Cloud Kitchen', icon: <Cloud size={20} />, roles: ['admin', 'manager'] },
      { path: '/admin/pos', label: 'Point of Sale', icon: <Monitor size={20} />, roles: ['admin', 'manager'] },
      { path: '/admin/tables', label: 'Tables', icon: <UtensilsCrossed size={20} />, roles: ['admin', 'manager'] },
      { path: '/admin/reservations', label: 'Reservations', icon: <CalendarDays size={20} />, badge: 3, roles: ['admin', 'manager'] },
    ],
  },
  {
    title: 'Catalog',
    items: [
      { path: '/admin/menu', label: 'Menu Management', icon: <BookOpen size={20} /> },
      { path: '/admin/inventory', label: 'Inventory', icon: <Package size={20} />, badge: 5 },
      { path: '/admin/suppliers', label: 'Suppliers', icon: <Truck size={20} />, roles: ['admin', 'manager'] },
    ],
  },
  {
    title: 'People',
    roles: ['admin', 'manager'],
    items: [
      { path: '/admin/employees', label: 'Employees', icon: <Users size={20} /> },
      { path: '/admin/attendance', label: 'Attendance', icon: <Clock size={20} /> },
      { path: '/admin/customers', label: 'Customers', icon: <Heart size={20} /> },
      { path: '/admin/loyalty', label: 'Loyalty Program', icon: <Award size={20} /> },
    ],
  },
  {
    title: 'Business',
    roles: ['admin'],
    items: [
      { path: '/admin/finance', label: 'Finance', icon: <DollarSign size={20} /> },
      { path: '/admin/reports', label: 'Reports', icon: <BarChart3 size={20} /> },
      { path: '/admin/analytics', label: 'Analytics', icon: <TrendingUp size={20} /> },
      { path: '/admin/marketing', label: 'Marketing', icon: <Megaphone size={20} /> },
    ],
  },
  {
    title: 'Channels',
    roles: ['admin', 'manager'],
    items: [
      { path: '/admin/delivery', label: 'Delivery Partners', icon: <Bike size={20} /> },
      { path: '/admin/branches', label: 'Branches', icon: <Building2 size={20} /> },
      { path: '/admin/reviews', label: 'Review Center', icon: <Star size={20} /> },
    ],
  },
  {
    title: 'System',
    roles: ['admin'],
    items: [
      { path: '/admin/notifications', label: 'Notifications', icon: <Bell size={20} />, badge: 4 },
      { path: '/admin/settings', label: 'Settings', icon: <Settings size={20} /> },
      { path: '/admin/help', label: 'Help Center', icon: <HelpCircle size={20} /> },
    ],
  },
];

const ROLE_LABELS: Record<string, { label: string; color: string; emoji: string }> = {
  admin:        { label: 'Administrator', color: '#f59e0b', emoji: '👑' },
  manager:      { label: 'Manager',       color: '#6366f1', emoji: '🏢' },
  kitchen_staff:{ label: 'Kitchen Staff', color: '#10b981', emoji: '👨‍🍳' },
  customer:     { label: 'Customer',      color: '#3b82f6', emoji: '🛍️' },
};

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ collapsed, onToggle, mobileOpen, onMobileClose }) => {
  const { currentUser, logout } = useApp();
  const navigate = useNavigate();

  const userRole = (currentUser?.role ?? 'admin') as Role;
  const roleInfo = ROLE_LABELS[userRole] ?? ROLE_LABELS['admin'];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Filter sections and items based on role
  const visibleSections = navSections
    .filter(section => !section.roles || section.roles.includes(userRole))
    .map(section => ({
      ...section,
      items: section.items.filter(item => !item.roles || item.roles.includes(userRole)),
    }))
    .filter(section => section.items.length > 0);

  const sidebarClasses = [
    styles.sidebar,
    collapsed ? styles.collapsed : '',
    mobileOpen ? styles.mobileOpen : '',
  ].filter(Boolean).join(' ');

  return (
    <>
      <aside className={sidebarClasses}>
        {/* Logo */}
        <div className={styles.logoSection}>
          <div className={styles.logoIcon}>🍽️</div>
          <div className={styles.logoText}>
            <span className={styles.logoName}>RestaurantOS</span>
            <span className={styles.logoSub}>Management Suite</span>
          </div>
        </div>

        {/* Role Badge */}
        {!collapsed && currentUser && (
          <div style={{
            margin: '0 12px 12px',
            padding: '10px 14px',
            borderRadius: '10px',
            background: `${roleInfo.color}18`,
            border: `1px solid ${roleInfo.color}40`,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}>
            <span style={{ fontSize: '20px' }}>{roleInfo.emoji}</span>
            <div style={{ overflow: 'hidden' }}>
              <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', fontWeight: 500 }}>Logged in as</div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: roleInfo.color, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {currentUser.name}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>{roleInfo.label}</div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className={styles.nav}>
          {visibleSections.map((section) => (
            <div key={section.title} className={styles.navSection}>
              <div className={styles.navSectionTitle}>{section.title}</div>
              {section.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `${styles.navItem} ${isActive ? styles.active : ''}`
                  }
                  onClick={() => onMobileClose()}
                  end={item.path === '/admin'}
                >
                  <span className={styles.navIcon}>{item.icon}</span>
                  <span className={styles.navLabel}>{item.label}</span>
                  {item.badge && (
                    <span className={styles.navBadge}>{item.badge}</span>
                  )}
                  {collapsed && (
                    <span className={styles.tooltip}>{item.label}</span>
                  )}
                </NavLink>
              ))}
            </div>
          ))}

          {/* Logout button at bottom */}
          <div className={styles.navSection}>
            <button
              onClick={handleLogout}
              className={styles.navItem}
              style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', textAlign: 'left' }}
            >
              <span className={styles.navIcon}><LogOut size={20} /></span>
              <span className={styles.navLabel}>Logout</span>
              {collapsed && <span className={styles.tooltip}>Logout</span>}
            </button>
          </div>
        </nav>

        {/* Collapse Toggle */}
        <button className={styles.collapseBtn} onClick={onToggle}>
          <ChevronsLeft size={20} className={styles.collapseIcon} />
        </button>
      </aside>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div className={`${styles.overlay} ${styles.show}`} onClick={onMobileClose} />
      )}
    </>
  );
};

export default Sidebar;
