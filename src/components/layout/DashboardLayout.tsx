import React, { useState, useCallback, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopNav from './TopNav';
import CommandPalette from '../ui/CommandPalette';
import { useApp } from '../../context/AppContext';

const DashboardLayout: React.FC = () => {
  const { currentUser } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  // Route guards for role-based authorization
  const kitchenOnlyRoutes = ['/admin/kitchen', '/admin/menu', '/admin/inventory'];
  const cashierOnlyRoutes = ['/admin/pos', '/admin/orders'];
  const waiterOnlyRoutes = ['/admin/pos', '/admin/kitchen', '/admin/tables', '/admin/reservations'];
  const adminOnlyRoutes = ['/admin/finance', '/admin/reports', '/admin/analytics', '/admin/marketing', '/admin/settings', '/admin/help', '/admin/notifications'];

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }
    if (currentUser.role === 'customer') {
      navigate('/');
      return;
    }
    // Kitchen staff route guard
    if (currentUser.role === 'kitchen_staff') {
      const isAllowed = kitchenOnlyRoutes.some(r => location.pathname.startsWith(r));
      if (!isAllowed) { navigate('/admin/kitchen'); return; }
    }
    // Cashier route guard
    if (currentUser.role === 'cashier') {
      const isAllowed = cashierOnlyRoutes.some(r => location.pathname.startsWith(r));
      if (!isAllowed) { navigate('/admin/pos'); return; }
    }
    // Waiter route guard
    if (currentUser.role === 'waiter') {
      const isAllowed = waiterOnlyRoutes.some(r => location.pathname.startsWith(r));
      if (!isAllowed) { navigate('/admin/pos'); return; }
    }
    // Manager route guard
    if (currentUser.role === 'manager') {
      const isRestricted = adminOnlyRoutes.some(r => location.pathname.startsWith(r));
      if (isRestricted) { navigate('/admin'); return; }
    }
  }, [currentUser, location.pathname, navigate]);

  const toggleSidebar = useCallback(() => {
    setSidebarCollapsed(prev => !prev);
  }, []);

  const closeMobile = useCallback(() => {
    setMobileOpen(false);
  }, []);

  const openMobile = useCallback(() => {
    setMobileOpen(true);
  }, []);

  // Ctrl+K / Cmd+K to open command palette
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(prev => !prev);
      }
      if (e.key === 'Escape') {
        setCommandPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768;

  const mainStyle: React.CSSProperties = {
    marginLeft: isMobile ? 0 : (sidebarCollapsed ? 'var(--sidebar-collapsed-width)' : 'var(--sidebar-width)'),
    marginTop: 'var(--topnav-height)',
    minHeight: 'calc(100vh - var(--topnav-height))',
    transition: 'margin-left var(--duration-slow) var(--ease-out)',
    background: 'var(--bg-primary)',
    padding: isMobile ? '0 var(--space-3)' : undefined,
  };

  return (
    <div>
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={toggleSidebar}
        mobileOpen={mobileOpen}
        onMobileClose={closeMobile}
      />
      <TopNav
        sidebarCollapsed={sidebarCollapsed}
        onMenuClick={openMobile}
        onSearchClick={() => setCommandPaletteOpen(true)}
      />
      <main style={mainStyle}>
        <Outlet />
      </main>
      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
      />
    </div>
  );
};

export default DashboardLayout;
