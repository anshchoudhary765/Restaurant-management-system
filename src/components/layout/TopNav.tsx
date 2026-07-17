import React, { useState, useEffect } from 'react';
import {
  Search, Bell, ChefHat, Sun, Moon, Globe, Plus,
  Menu, ChevronDown, Wifi, WifiOff
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import styles from './TopNav.module.css';

interface TopNavProps {
  sidebarCollapsed: boolean;
  onMenuClick: () => void;
  onSearchClick: () => void;
}

const TopNav: React.FC<TopNavProps> = ({ sidebarCollapsed, onMenuClick, onSearchClick }) => {
  const { orders } = useApp();
  const preparingOrdersCount = orders.filter(o => o.status === 'preparing').length;
  const pendingOrdersCount = orders.filter(o => o.status === 'pending').length;

  const [currentTime, setCurrentTime] = useState(new Date());
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });
  };

  return (
    <header className={`${styles.topnav} ${sidebarCollapsed ? styles.sidebarCollapsed : ''}`}>
      {/* Left */}
      <div className={styles.left}>
        <button className={styles.menuBtn} onClick={onMenuClick}>
          <Menu size={20} />
        </button>

        <button className={styles.switcher}>
          <span className={styles.switcherLabel}>Restaurant:</span>
          The Grand Kitchen
          <ChevronDown size={14} />
        </button>

        <button className={styles.switcher}>
          <span className={styles.switcherLabel}>Branch:</span>
          Main Branch
          <ChevronDown size={14} />
        </button>

        <button className={styles.searchBtn} onClick={onSearchClick}>
          <Search size={16} />
          <span>Search anything...</span>
          <span className={styles.searchKbd}>⌘K</span>
        </button>
      </div>

      {/* Right */}
      <div className={styles.right}>
        <div className={styles.clock}>{formatTime(currentTime)}</div>

        <div className={styles.divider} />

        <div className={styles.wifiContainer} style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '0 4px' }}>
          {isOnline ? <Wifi size={14} color="var(--status-success)" /> : <WifiOff size={14} color="var(--red-500)" />}
          <div className={`${styles.statusDot} ${!isOnline ? styles.statusOffline : ''}`} />
        </div>

        <div className={styles.divider} />

        <button className={styles.iconBtn} title="Kitchen Alerts">
          <ChefHat size={18} />
          {preparingOrdersCount > 0 && (
            <span className={styles.iconBtnBadge}>{preparingOrdersCount}</span>
          )}
        </button>

        <button className={styles.iconBtn} title="Notifications">
          <Bell size={18} />
          {pendingOrdersCount > 0 && (
            <span className={styles.iconBtnBadge}>{pendingOrdersCount}</span>
          )}
        </button>

        <button className={styles.quickAdd} title="Quick Add">
          <Plus size={18} />
        </button>

        <div className={styles.divider} />

        <button className={styles.profile}>
          <div className={styles.profileAvatar}>VG</div>
          <div className={styles.profileInfo}>
            <span className={styles.profileName}>Vikash Gupta</span>
            <span className={styles.profileRole}>Manager</span>
          </div>
          <ChevronDown size={14} style={{ color: 'var(--text-muted)' }} />
        </button>
      </div>
    </header>
  );
};

export default TopNav;
