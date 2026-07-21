import React, { useState, useEffect } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ShoppingBag, Calendar, User, ShoppingCart, X, Plus, Minus, Trash2, Eye, Type, Flame, MapPin, Menu } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getDishImage } from '../../utils/imageMapper';
import styles from './CustomerLayout.module.css';

const CustomerLayout: React.FC = () => {
  const { cart, removeFromCart, updateCartQty, userProfile, currentUser, logout, orders } = useApp();
  const activeOrdersCount = orders.filter(o => 
    (o.customer.name === userProfile.name || (currentUser && o.customer_id === currentUser.id)) && 
    ['pending', 'accepted', 'preparing', 'ready'].includes(o.status)
  ).length;
  const [scrolled, setScrolled] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  
  // Accessibility states
  const [highContrast, setHighContrast] = useState(false);
  const [largeText, setLargeText] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const toggleHighContrast = () => setHighContrast(!highContrast);
  const toggleLargeText = () => setLargeText(!largeText);

  // Close dropdown on click outside
  useEffect(() => {
    if (!showUserDropdown) return;
    const handleOutsideClick = () => setShowUserDropdown(false);
    window.addEventListener('click', handleOutsideClick);
    return () => window.removeEventListener('click', handleOutsideClick);
  }, [showUserDropdown]);

  return (
    <div className={`${styles.layout} ${highContrast ? styles.highContrast : ''} ${largeText ? styles.largeText : ''}`}>
      {/* Accessibility Control Bar */}
      <div className={styles.accessibilityBar}>
        <span>Accessibility:</span>
        <button onClick={toggleHighContrast} className={styles.accessibilityBtn}>
          <Eye size={12} /> {highContrast ? 'Standard Contrast' : 'High Contrast Mode'}
        </button>
        <button onClick={toggleLargeText} className={styles.accessibilityBtn}>
          <Type size={12} /> {largeText ? 'Default Text Size' : 'Large Text Mode'}
        </button>
      </div>

      {/* Header */}
      <header className={`${styles.header} ${scrolled ? styles.scrolled : ''}`}>
        <Link to="/" className={styles.logo}>
          <div className={`${styles.logoFlameWrap} gradient-warm shadow-glow`}>
            <Flame className={styles.logoFlameIcon} />
          </div>
          <div className={styles.logoMeta}>
            <span className={styles.logoText}>RestaurantOS</span>
            <span className={styles.logoSubtext}>Fresh · Fast · Delivered</span>
          </div>
        </Link>

        {/* Location pill */}
        <div className={styles.locationPill}>
          <MapPin size={14} className={styles.locationPinIcon} />
          <span className={styles.locationCity}>Bandra West</span>
          <span className={styles.locationEta}>· 20 min</span>
        </div>

        {/* Navigation */}
        <nav className={styles.navLinks}>
          <NavLink to="/" className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`} end>Home</NavLink>
          <NavLink to="/menu" className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}>Menu</NavLink>
          <NavLink to="/brands" className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}>Brands</NavLink>
          <NavLink to="/reservations" className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}>Reservations</NavLink>
          <NavLink to="/catering" className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}>Catering</NavLink>
          <NavLink to="/gift-cards" className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}>Gift Cards</NavLink>
          <NavLink to="/wallet" className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}>Wallet</NavLink>
          <NavLink to="/locations" className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}>Locations</NavLink>
          <NavLink to="/reviews" className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}>Reviews</NavLink>
          {currentUser && (
            <NavLink to="/user/dashboard" className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}>
              My Orders
              {activeOrdersCount > 0 && (
                <span className={styles.activeOrdersBadge}>{activeOrdersCount}</span>
              )}
            </NavLink>
          )}
          {currentUser && currentUser.role !== 'customer' && (
            <NavLink 
              to={
                currentUser.role === 'admin' || currentUser.role === 'manager' ? '/admin' :
                currentUser.role === 'kitchen_staff' ? '/admin/kitchen' : '/admin/pos'
              } 
              className={styles.navLink} 
              style={{ color: 'var(--primary)', fontWeight: 'bold' }}
            >
              {
                currentUser.role === 'admin' ? '👑 Admin Suite' :
                currentUser.role === 'manager' ? '🏢 Manager Suite' :
                currentUser.role === 'kitchen_staff' ? '👨‍🍳 Kitchen Display' :
                currentUser.role === 'cashier' ? '💸 Cashier POS' : '🤵 Waiter POS'
              }
            </NavLink>
          )}
        </nav>

        {/* Actions */}
        <div className={styles.actions}>
          <button className={styles.cartTriggerBtn} onClick={() => setCartOpen(true)} title="View Cart">
            <ShoppingBag size={18} />
            <span className={styles.cartBtnText}>Cart</span>
            {totalCartItems > 0 && (
              <span className={styles.cartBadge}>
                {totalCartItems}
              </span>
            )}
          </button>

          {/* User Sign In / Profile dropdown */}
          {currentUser ? (
            <div className={styles.userDropdownContainer} onClick={e => e.stopPropagation()}>
              <button className={styles.userInitialBtn} onClick={() => setShowUserDropdown(!showUserDropdown)}>
                {currentUser.email === 'admin' ? (
                  <img src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80" alt="Admin" className={styles.avatarImg} />
                ) : currentUser.email === 'manager' ? (
                  <img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=80&h=80&q=80" alt="Manager" className={styles.avatarImg} />
                ) : currentUser.email === 'kitchen' ? (
                  <img src="https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=80&h=80&q=80" alt="Kitchen" className={styles.avatarImg} />
                ) : currentUser.name.toLowerCase().includes('khushi') ? (
                  <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&h=80&q=80" alt="User" className={styles.avatarImg} />
                ) : (
                  <span className={styles.avatarInitials}>
                    {currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                  </span>
                )}
                {/* Glowing Online Status Dot */}
                <span className={styles.onlineDot} />
                {activeOrdersCount > 0 && (
                  <span className={styles.profileBadgeNotification}>{activeOrdersCount}</span>
                )}
              </button>
              {showUserDropdown && (
                <div className={`${styles.userDropdown} shadow-md`}>
                  <div className={styles.userDropdownHeader}>
                    <div className={styles.dropdownName}>{currentUser.name}</div>
                    <div className={styles.dropdownEmail}>{currentUser.email}</div>
                  </div>
                  <div className={styles.dropdownDivider} />
                  <Link to="/user/dashboard" className={styles.dropdownItem} onClick={() => setShowUserDropdown(false)}>My Dashboard</Link>
                  {currentUser.role !== 'customer' && (
                    <Link 
                      to={
                        currentUser.role === 'admin' || currentUser.role === 'manager' ? '/admin' :
                        currentUser.role === 'kitchen_staff' ? '/admin/kitchen' : '/admin/pos'
                      } 
                      className={styles.dropdownItem} 
                      onClick={() => setShowUserDropdown(false)}
                      style={{ color: 'var(--primary)', fontWeight: 'bold' }}
                    >
                      {
                        currentUser.role === 'admin' ? 'Admin Suite' :
                        currentUser.role === 'manager' ? 'Manager Suite' :
                        currentUser.role === 'kitchen_staff' ? 'Kitchen Display' :
                        currentUser.role === 'cashier' ? 'Cashier POS' : 'Waiter POS'
                      }
                    </Link>
                  )}
                  <button
                    className={styles.dropdownLogoutBtn}
                    onClick={() => {
                      logout();
                      setShowUserDropdown(false);
                      navigate('/');
                    }}
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className={styles.loggedOutActions}>
              <div className={styles.navbarUserPlaceholder} title="Not Signed In">
                <User size={16} />
              </div>
              <Link to="/login" className={`${styles.signInBtn} gradient-warm shadow-glow`}>Sign In</Link>
            </div>
          )}
          {/* Mobile hamburger menu button */}
          <button className={styles.mobileMenuBtn} onClick={() => setMobileNavOpen(true)} title="Menu">
            <Menu size={20} />
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <div className={`${styles.mobileNavOverlay} ${mobileNavOpen ? styles.open : ''}`} onClick={() => setMobileNavOpen(false)} />
      <div className={`${styles.mobileNavDrawer} ${mobileNavOpen ? styles.open : ''}`}>
        <div className={styles.mobileNavHeader}>
          <span className={styles.mobileNavTitle}>Menu</span>
          <button className={styles.mobileNavCloseBtn} onClick={() => setMobileNavOpen(false)}>
            <X size={20} />
          </button>
        </div>
        <nav className={styles.mobileNavLinks}>
          <NavLink to="/" className={({ isActive }) => `${styles.mobileNavLink} ${isActive ? styles.mobileNavLinkActive : ''}`} end onClick={() => setMobileNavOpen(false)}>Home</NavLink>
          <NavLink to="/menu" className={({ isActive }) => `${styles.mobileNavLink} ${isActive ? styles.mobileNavLinkActive : ''}`} onClick={() => setMobileNavOpen(false)}>Menu</NavLink>
          <NavLink to="/brands" className={({ isActive }) => `${styles.mobileNavLink} ${isActive ? styles.mobileNavLinkActive : ''}`} onClick={() => setMobileNavOpen(false)}>Brands</NavLink>
          <NavLink to="/reservations" className={({ isActive }) => `${styles.mobileNavLink} ${isActive ? styles.mobileNavLinkActive : ''}`} onClick={() => setMobileNavOpen(false)}>Reservations</NavLink>
          <NavLink to="/catering" className={({ isActive }) => `${styles.mobileNavLink} ${isActive ? styles.mobileNavLinkActive : ''}`} onClick={() => setMobileNavOpen(false)}>Catering</NavLink>
          <NavLink to="/gift-cards" className={({ isActive }) => `${styles.mobileNavLink} ${isActive ? styles.mobileNavLinkActive : ''}`} onClick={() => setMobileNavOpen(false)}>Gift Cards</NavLink>
          <NavLink to="/wallet" className={({ isActive }) => `${styles.mobileNavLink} ${isActive ? styles.mobileNavLinkActive : ''}`} onClick={() => setMobileNavOpen(false)}>Wallet</NavLink>
          <NavLink to="/locations" className={({ isActive }) => `${styles.mobileNavLink} ${isActive ? styles.mobileNavLinkActive : ''}`} onClick={() => setMobileNavOpen(false)}>Locations</NavLink>
          <NavLink to="/reviews" className={({ isActive }) => `${styles.mobileNavLink} ${isActive ? styles.mobileNavLinkActive : ''}`} onClick={() => setMobileNavOpen(false)}>Reviews</NavLink>
          {currentUser && (
            <NavLink to="/user/dashboard" className={({ isActive }) => `${styles.mobileNavLink} ${isActive ? styles.mobileNavLinkActive : ''}`} onClick={() => setMobileNavOpen(false)}>My Orders</NavLink>
          )}
          {currentUser && currentUser.role !== 'customer' && (
            <NavLink
              to={
                currentUser.role === 'admin' || currentUser.role === 'manager' ? '/admin' :
                currentUser.role === 'kitchen_staff' ? '/admin/kitchen' : '/admin/pos'
              }
              className={styles.mobileNavLink}
              onClick={() => setMobileNavOpen(false)}
              style={{ color: 'var(--primary)', fontWeight: 'bold' }}
            >
              {
                currentUser.role === 'admin' ? '👑 Admin Suite' :
                currentUser.role === 'manager' ? '🏢 Manager Suite' :
                currentUser.role === 'kitchen_staff' ? '👨‍🍳 Kitchen Display' :
                currentUser.role === 'cashier' ? '💸 Cashier POS' : '🤵 Waiter POS'
              }
            </NavLink>
          )}
        </nav>
      </div>

      {/* Main Outlet */}
      <div style={{ marginTop: 'calc(var(--topnav-height) + 32px)', flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Outlet />
      </div>

      {/* Slide-over Cart Drawer */}
      {cartOpen && (
        <div className={styles.cartOverlay} onClick={() => setCartOpen(false)}>
          <div className={styles.cartDrawer} onClick={e => e.stopPropagation()}>
            <div className={styles.cartHeader}>
              <h2>My Order Cart</h2>
              <button className={styles.closeCartBtn} onClick={() => setCartOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <div className={styles.cartContent}>
              {cart.length === 0 ? (
                <div className={styles.cartEmpty}>
                  <div className={styles.cartEmptyIconWrap}>
                    <ShoppingBag size={28} />
                  </div>
                  <p className={styles.cartEmptyTitle}>Your cart is empty</p>
                  <p className={styles.cartEmptySub}>Add delicious dishes to get started</p>
                  <Link to="/menu" className={styles.browseBtn} onClick={() => setCartOpen(false)}>Browse Menu</Link>
                </div>
              ) : (
                <div className={styles.cartItemsList}>
                  {cart.map(item => (
                    <div key={item.id} className={styles.cartItemCard}>
                      <div className={styles.cartItemEmojiWrap}>
                        {(() => {
                          const resolvedImage = getDishImage(item.name, item.image);
                          return resolvedImage ? (
                            <img src={resolvedImage} alt={item.name} className={styles.cartItemImg} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'var(--radius-md)' }} />
                          ) : (
                            item.image || '🍛'
                          );
                        })()}
                      </div>
                      <div className={styles.cartItemInfo}>
                        <div className={styles.cartItemHeaderRow}>
                          <span className={styles.cartItemName}>{item.name}</span>
                          <button className={styles.cartItemTrash} onClick={() => removeFromCart(item.id)} aria-label="Remove item">
                            <Trash2 size={14} />
                          </button>
                        </div>
                        <p className={styles.cartItemSinglePrice}>₹{item.price} each</p>
                        
                        {item.customizations && item.customizations.length > 0 && (
                          <div className={styles.cartItemCustomization}>
                            + {item.customizations.join(', ')}
                          </div>
                        )}
                        
                        <div className={styles.cartItemActions}>
                          <div className={styles.qtyControl}>
                            <button className={styles.qtyBtn} onClick={() => updateCartQty(item.id, item.quantity - 1)}>
                              <Minus size={11} />
                            </button>
                            <span className={styles.qtyVal}>{item.quantity}</span>
                            <button className={styles.qtyBtn} onClick={() => updateCartQty(item.id, item.quantity + 1)}>
                              <Plus size={11} />
                            </button>
                          </div>
                          <span className={styles.cartItemTotalPrice}>₹{item.price * item.quantity}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className={styles.cartFooter}>
                <div className={styles.cartSubtotalRow}>
                  <span>Subtotal</span>
                  <span className={styles.cartSubtotalVal}>₹{cartSubtotal.toLocaleString()}</span>
                </div>
                <button
                  className={styles.checkoutBtn}
                  onClick={() => {
                    setCartOpen(false);
                    if (currentUser) {
                      navigate('/checkout');
                    } else {
                      navigate('/login?redirect=/checkout');
                    }
                  }}
                >
                  Proceed to Checkout
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className={styles.footer}>
        <div className={styles.footerGrid}>
          <div className={styles.footerCol}>
            <div className={styles.footerBrand}>RestaurantOS</div>
            <p className={styles.footerText}>
              A premium, Apple-inspired dining and management experience built for multi-branch culinary brands and cloud kitchens.
            </p>
          </div>
          <div className={styles.footerCol}>
            <div className={styles.footerTitle}>Public Portal</div>
            <div className={styles.footerLinks}>
              <Link to="/menu" className={styles.footerLink}>Browse Menu</Link>
              <Link to="/reservations" className={styles.footerLink}>Book a Table</Link>
              <Link to="/brands" className={styles.footerLink}>Virtual Brands</Link>
              <Link to="/catering" className={styles.footerLink}>Catering & Events</Link>
            </div>
          </div>
          <div className={styles.footerCol}>
            <div className={styles.footerTitle}>Support & Info</div>
            <div className={styles.footerLinks}>
              <Link to="/locations" className={styles.footerLink}>Our Locations</Link>
              <Link to="/reviews" className={styles.footerLink}>Customer Reviews</Link>
              <Link to="/gift-cards" className={styles.footerLink}>Purchase Gift Cards</Link>
              {currentUser && currentUser.role !== 'customer' && (
                <Link to="/admin" className={styles.footerLink}>Dashboard Admin Suite</Link>
              )}
            </div>
          </div>
        </div>
        <div className={styles.footerBottom}>
          <span className={styles.footerCopy}>&copy; 2026 RestaurantOS Suite. All rights reserved.</span>
          <div className={styles.footerMeta}>
            <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>Designed for High-Fidelity Restaurant Operations</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default CustomerLayout;
