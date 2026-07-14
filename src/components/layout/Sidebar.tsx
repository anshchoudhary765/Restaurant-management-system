import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, ShoppingCart, ChefHat, Cloud, Monitor,
  UtensilsCrossed, CalendarDays, BookOpen, Package, Truck,
  Users, Clock, Heart, Award, DollarSign, BarChart3,
  TrendingUp, Megaphone, Bike, Building2, Star,
  Bell, Settings, HelpCircle, LogOut, ChevronsLeft
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import styles from './Sidebar.module.css'; // premium warm cream theme v3

interface NavItemData {
  path: string;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}

interface NavSection {
  title: string;
  items: NavItemData[];
}

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ collapsed, onToggle, mobileOpen, onMobileClose }) => {
  const location = useLocation();
  const { orders, reservations, currentUser } = useApp();

  const activeOrdersCount = orders.filter(o => ['pending', 'accepted', 'preparing', 'ready'].includes(o.status)).length;
  const kitchenOrdersCount = orders.filter(o => o.status === 'preparing').length;
  const upcomingResCount = reservations.filter(r => r.status === 'upcoming').length;

  const filterItem = (path: string): boolean => {
    if (!currentUser) return false;
    const role = currentUser.role;
    if (role === 'admin') return true;
    if (role === 'kitchen_staff') {
      return ['/admin/kitchen', '/admin/menu', '/admin/inventory'].includes(path);
    }
    if (role === 'cashier') {
      return ['/admin/pos', '/admin/orders'].includes(path);
    }
    if (role === 'waiter') {
      return ['/admin/pos', '/admin/kitchen', '/admin/tables', '/admin/reservations'].includes(path);
    }
    if (role === 'manager') {
      const restricted = ['/admin/finance', '/admin/reports', '/admin/analytics', '/admin/marketing', '/admin/settings', '/admin/help', '/admin/notifications'];
      return !restricted.includes(path);
    }
    return false;
  };

  const navSections: NavSection[] = [
    {
      title: 'Overview',
      items: [
        { path: '/admin', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
      ],
    },
    {
      title: 'Operations',
      items: [
        { path: '/admin/orders', label: 'Orders', icon: <ShoppingCart size={20} />, badge: activeOrdersCount > 0 ? activeOrdersCount : undefined },
        { path: '/admin/kitchen', label: 'Kitchen Display', icon: <ChefHat size={20} />, badge: kitchenOrdersCount > 0 ? kitchenOrdersCount : undefined },
        { path: '/admin/cloud-kitchen', label: 'Cloud Kitchen', icon: <Cloud size={20} /> },
        { path: '/admin/pos', label: 'Point of Sale', icon: <Monitor size={20} /> },
        { path: '/admin/tables', label: 'Tables', icon: <UtensilsCrossed size={20} /> },
        { path: '/admin/reservations', label: 'Reservations', icon: <CalendarDays size={20} />, badge: upcomingResCount > 0 ? upcomingResCount : undefined },
      ],
    },
    {
      title: 'Catalog',
      items: [
        { path: '/admin/menu', label: 'Menu Management', icon: <BookOpen size={20} /> },
        { path: '/admin/inventory', label: 'Inventory', icon: <Package size={20} /> },
        { path: '/admin/suppliers', label: 'Suppliers', icon: <Truck size={20} /> },
      ],
    },
    {
      title: 'People',
      items: [
        { path: '/admin/employees', label: 'Employees', icon: <Users size={20} /> },
        { path: '/admin/attendance', label: 'Attendance', icon: <Clock size={20} /> },
        { path: '/admin/customers', label: 'Customers', icon: <Heart size={20} /> },
        { path: '/admin/loyalty', label: 'Loyalty Program', icon: <Award size={20} /> },
      ],
    },
    {
      title: 'Business',
      items: [
        { path: '/admin/finance', label: 'Finance', icon: <DollarSign size={20} /> },
        { path: '/admin/reports', label: 'Reports', icon: <BarChart3 size={20} /> },
        { path: '/admin/analytics', label: 'Analytics', icon: <TrendingUp size={20} /> },
        { path: '/admin/marketing', label: 'Marketing', icon: <Megaphone size={20} /> },
      ],
    },
    {
      title: 'Channels',
      items: [
        { path: '/admin/delivery', label: 'Delivery Partners', icon: <Bike size={20} /> },
        { path: '/admin/branches', label: 'Branches', icon: <Building2 size={20} /> },
        { path: '/admin/reviews', label: 'Review Center', icon: <Star size={20} /> },
      ],
    },
    {
      title: 'System',
      items: [
        { path: '/admin/notifications', label: 'Notifications', icon: <Bell size={20} />, badge: activeOrdersCount > 0 ? activeOrdersCount : undefined },
        { path: '/admin/settings', label: 'Settings', icon: <Settings size={20} /> },
        { path: '/admin/help', label: 'Help Center', icon: <HelpCircle size={20} /> },
      ],
    },
  ];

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

        {/* Navigation */}
        <nav className={styles.nav}>
          {navSections
            .map((section) => ({
              ...section,
              items: section.items.filter(item => filterItem(item.path))
            }))
            .filter(section => section.items.length > 0)
            .map((section) => (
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
                  end={item.path === '/'}
                >
                  <span className={styles.navIcon}>{item.icon}</span>
                  <span className={styles.navLabel}>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className={styles.navBadge}>{item.badge}</span>
                  )}
                  {collapsed && (
                    <span className={styles.tooltip}>{item.label}</span>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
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
