import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, LayoutDashboard, ShoppingCart, ChefHat, Monitor,
  UtensilsCrossed, CalendarDays, BookOpen, Package, Users,
  Heart, Settings, BarChart3, X, ArrowRight, Clock
} from 'lucide-react';
import styles from './CommandPalette.module.css';

interface CommandItem {
  id: string;
  label: string;
  description?: string;
  icon: React.ReactNode;
  path: string;
  category: string;
}

const commands: CommandItem[] = [
  { id: 'dashboard', label: 'Dashboard', description: 'Overview & analytics', icon: <LayoutDashboard size={18} />, path: '/admin', category: 'Pages' },
  { id: 'orders', label: 'Orders', description: 'Manage all orders', icon: <ShoppingCart size={18} />, path: '/admin/orders', category: 'Pages' },
  { id: 'kitchen', label: 'Kitchen Display', description: 'Kitchen order queue', icon: <ChefHat size={18} />, path: '/admin/kitchen', category: 'Pages' },
  { id: 'pos', label: 'Point of Sale', description: 'POS terminal', icon: <Monitor size={18} />, path: '/admin/pos', category: 'Pages' },
  { id: 'tables', label: 'Tables', description: 'Floor plan & management', icon: <UtensilsCrossed size={18} />, path: '/admin/tables', category: 'Pages' },
  { id: 'reservations', label: 'Reservations', description: 'Booking management', icon: <CalendarDays size={18} />, path: '/admin/reservations', category: 'Pages' },
  { id: 'menu', label: 'Menu Management', description: 'Items, categories & pricing', icon: <BookOpen size={18} />, path: '/admin/menu', category: 'Pages' },
  { id: 'inventory', label: 'Inventory', description: 'Stock management', icon: <Package size={18} />, path: '/admin/inventory', category: 'Pages' },
  { id: 'employees', label: 'Employees', description: 'Staff management', icon: <Users size={18} />, path: '/admin/employees', category: 'Pages' },
  { id: 'customers', label: 'Customers', description: 'CRM & loyalty', icon: <Heart size={18} />, path: '/admin/customers', category: 'Pages' },
  { id: 'reports', label: 'Reports', description: 'Business reports', icon: <BarChart3 size={18} />, path: '/admin/reports', category: 'Pages' },
  { id: 'settings', label: 'Settings', description: 'App configuration', icon: <Settings size={18} />, path: '/admin/settings', category: 'Pages' },
];

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const filtered = commands.filter(cmd =>
    cmd.label.toLowerCase().includes(query.toLowerCase()) ||
    (cmd.description || '').toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const handleSelect = (item: CommandItem) => {
    navigate(item.path);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(prev => Math.min(prev + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(prev => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      handleSelect(filtered[activeIndex]);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.palette} onClick={e => e.stopPropagation()}>
        <div className={styles.inputWrap}>
          <Search size={18} className={styles.searchIcon} />
          <input
            ref={inputRef}
            className={styles.input}
            placeholder="Search pages, orders, customers..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button className={styles.closeBtn} onClick={onClose}>
            <X size={14} />
          </button>
        </div>

        <div className={styles.results}>
          {filtered.length === 0 ? (
            <div className={styles.empty}>
              <Search size={40} style={{ opacity: 0.2 }} />
              <p>No results found for "{query}"</p>
            </div>
          ) : (
            <>
              <div className={styles.category}>Pages</div>
              {filtered.map((item, index) => (
                <button
                  key={item.id}
                  className={`${styles.item} ${index === activeIndex ? styles.itemActive : ''}`}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setActiveIndex(index)}
                >
                  <span className={styles.itemIcon}>{item.icon}</span>
                  <div className={styles.itemText}>
                    <span className={styles.itemLabel}>{item.label}</span>
                    {item.description && (
                      <span className={styles.itemDesc}>{item.description}</span>
                    )}
                  </div>
                  <ArrowRight size={14} className={styles.itemArrow} />
                </button>
              ))}
            </>
          )}
        </div>

        <div className={styles.footer}>
          <span><kbd>↑↓</kbd> Navigate</span>
          <span><kbd>↵</kbd> Open</span>
          <span><kbd>Esc</kbd> Close</span>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
