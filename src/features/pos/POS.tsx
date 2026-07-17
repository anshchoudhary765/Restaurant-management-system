import React, { useState } from 'react';
import { Search, Plus, Minus, Trash2, CreditCard, Smartphone, Banknote, Wallet, Gift, QrCode, Printer, Mail, Pause, RotateCcw, X } from 'lucide-react';
import { menuCategories } from '../../data/mockMenu';
import { useApp } from '../../context/AppContext';
import { getDishImage } from '../../utils/imageMapper';
import styles from './POS.module.css';

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

const POS: React.FC = () => {
  const { menuItems } = useApp();
  const [activeCategory, setActiveCategory] = useState('all');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'menu' | 'cart'>('menu');

  const filteredItems = menuItems.filter(item => {
    const matchCategory = activeCategory === 'all' || item.category === activeCategory;
    const matchSearch = !search || item.name.toLowerCase().includes(search.toLowerCase());
    return matchCategory && matchSearch && item.available;
  });

  const addToCart = (item: typeof menuItems[0]) => {
    setCart(prev => {
      const existing = prev.find(c => c.id === item.id);
      if (existing) {
        return prev.map(c => c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c);
      }
      return [...prev, { id: item.id, name: item.name, price: item.price, quantity: 1 }];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setCart(prev => prev.map(c => c.id === id ? { ...c, quantity: Math.max(0, c.quantity + delta) } : c).filter(c => c.quantity > 0));
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(c => c.id !== id));
  };

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = Math.round(subtotal * 0.18);
  const total = subtotal + tax;

  const paymentMethods = [
    { key: 'cash', label: 'Cash', icon: <Banknote size={20} /> },
    { key: 'card', label: 'Card', icon: <CreditCard size={20} /> },
    { key: 'upi', label: 'UPI', icon: <Smartphone size={20} /> },
    { key: 'wallet', label: 'Wallet', icon: <Wallet size={20} /> },
    { key: 'gift', label: 'Gift Card', icon: <Gift size={20} /> },
  ];

  return (
    <div className={styles.pos}>
      {/* Bottom tab switcher for mobile */}
      <div className={styles.mobileTabs}>
        <button 
          className={`${styles.tabBtn} ${activeTab === 'menu' ? styles.tabActive : ''}`}
          onClick={() => setActiveTab('menu')}
        >
          🍽️ Menu ({filteredItems.length})
        </button>
        <button 
          className={`${styles.tabBtn} ${activeTab === 'cart' ? styles.tabActive : ''}`}
          onClick={() => setActiveTab('cart')}
        >
          🛒 Cart ({cart.reduce((sum, item) => sum + item.quantity, 0)})
        </button>
      </div>

      {/* Left Panel — Menu */}
      <div className={`${styles.menuPanel} ${activeTab === 'menu' ? styles.panelVisible : styles.panelHidden}`}>
        {/* Search */}
        <div className={styles.menuSearch}>
          <Search size={18} />
          <input placeholder="Search menu items..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        {/* Categories */}
        <div className={styles.categories}>
          <button className={`${styles.catBtn} ${activeCategory === 'all' ? styles.catActive : ''}`} onClick={() => setActiveCategory('all')}>
            All
          </button>
          {menuCategories.map(cat => (
            <button key={cat.id} className={`${styles.catBtn} ${activeCategory === cat.id ? styles.catActive : ''}`} onClick={() => setActiveCategory(cat.id)}>
              <span>{cat.icon}</span> {cat.name}
            </button>
          ))}
        </div>

        {/* Items Grid */}
        <div className={styles.itemsGrid}>
          {filteredItems.map(item => (
            <button key={item.id} className={`${styles.menuItem} ${!item.inStock ? styles.outOfStock : ''}`} onClick={() => item.inStock && addToCart(item)}>
              <div className={styles.menuItemImage}>
                {(() => {
                  const resolvedImage = getDishImage(item.name, item.image);
                  return resolvedImage ? (
                    <img src={resolvedImage} alt={item.name} />
                  ) : (
                    <span>{item.image || '🍛'}</span>
                  );
                })()}
              </div>
              <div className={styles.menuItemInfo}>
                <span className={styles.menuItemName}>{item.name}</span>
                <span className={styles.menuItemPrice}>₹{item.price}</span>
              </div>
              {item.badges.includes('best-seller') && <span className={styles.bestSeller}>★</span>}
              {!item.inStock && <div className={styles.stockOverlay}>Out of Stock</div>}
              {item.isVeg && <div className={styles.vegBadge} />}
            </button>
          ))}
        </div>
      </div>

      {/* Right Panel — Cart */}
      <div className={`${styles.cartPanel} ${activeTab === 'cart' ? styles.panelVisible : styles.panelHidden}`}>
        <div className={styles.cartHeader}>
          <h2>Current Order</h2>
          <span className={styles.cartCount}>{cart.length} items</span>
        </div>

        {/* Cart Items */}
        <div className={styles.cartItems}>
          {cart.length === 0 ? (
            <div className={styles.emptyCart}>
              <span style={{ fontSize: '48px' }}>🛒</span>
              <p>Cart is empty</p>
              <p className={styles.emptyHint}>Tap items to add them</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.id} className={styles.cartItem}>
                <div className={styles.cartItemInfo}>
                  <span className={styles.cartItemName}>{item.name}</span>
                  <span className={styles.cartItemPrice}>₹{item.price * item.quantity}</span>
                </div>
                <div className={styles.cartItemControls}>
                  <button className={styles.qtyBtn} onClick={() => updateQty(item.id, -1)}><Minus size={14} /></button>
                  <span className={styles.qty}>{item.quantity}</span>
                  <button className={styles.qtyBtn} onClick={() => updateQty(item.id, 1)}><Plus size={14} /></button>
                  <button className={styles.removeBtn} onClick={() => removeFromCart(item.id)}><Trash2 size={14} /></button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Totals */}
        {cart.length > 0 && (
          <>
            <div className={styles.totals}>
              <div className={styles.totalRow}><span>Subtotal</span><span>₹{subtotal.toLocaleString()}</span></div>
              <div className={styles.totalRow}><span>Tax (18% GST)</span><span>₹{tax.toLocaleString()}</span></div>
              <div className={`${styles.totalRow} ${styles.grandTotal}`}><span>Total</span><span>₹{total.toLocaleString()}</span></div>
            </div>

            {/* Payment Methods */}
            <div className={styles.paymentSection}>
              <h3 className={styles.paymentTitle}>Payment Method</h3>
              <div className={styles.paymentGrid}>
                {paymentMethods.map(pm => (
                  <button key={pm.key} className={`${styles.paymentBtn} ${paymentMethod === pm.key ? styles.paymentActive : ''}`} onClick={() => setPaymentMethod(pm.key)}>
                    {pm.icon}
                    <span>{pm.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Checkout Button */}
            <button className={styles.checkoutBtn}>
              <CreditCard size={18} />
              Charge ₹{total.toLocaleString()}
            </button>

            {/* Quick Actions */}
            <div className={styles.quickActions}>
              <button className={styles.quickBtn}><Pause size={14} /> Hold</button>
              <button className={styles.quickBtn}><RotateCcw size={14} /> Recall</button>
              <button className={styles.quickBtn}><Printer size={14} /> Print</button>
              <button className={styles.quickBtn}><QrCode size={14} /> QR</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default POS;
