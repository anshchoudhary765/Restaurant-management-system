import React, { useState } from 'react';
import { ShoppingBag, Star, Flame, Clock, Award } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import styles from './CloudKitchen.module.css';

interface VirtualBrand {
  id: string;
  name: string;
  logo: string;
  desc: string;
  themeClass: string;
  accentColor: string;
  rating: number;
  deliveryTime: number;
}

const brands: VirtualBrand[] = [
  { id: 'burger', name: 'Burger House', logo: '🍔', desc: 'Premium smashed burgers & craft milkshakes', themeClass: styles.burgerBrand, accentColor: '#F59E0B', rating: 4.8, deliveryTime: 25 },
  { id: 'pizza', name: 'Pizza Express', logo: '🍕', desc: 'Sourdough woodfired pizzas & fresh pasta', themeClass: styles.pizzaBrand, accentColor: '#EF4444', rating: 4.7, deliveryTime: 30 },
  { id: 'healthy', name: 'Healthy Bowls', logo: '🥗', desc: 'Fresh greens, organic quinoa & macro bowls', themeClass: styles.healthyBrand, accentColor: '#10B981', rating: 4.9, deliveryTime: 20 },
  { id: 'dessert', name: 'Desserts & Co', logo: '🍰', desc: 'Molten cakes, premium gelato & pastries', themeClass: styles.dessertBrand, accentColor: '#EC4899', rating: 4.6, deliveryTime: 15 },
];

const CloudKitchen: React.FC = () => {
  const { menuItems, addToCart } = useApp();
  const [activeBrand, setActiveBrand] = useState<VirtualBrand>(brands[0]);

  // Filter items matching the active brand tags
  const getBrandItems = (brandId: string) => {
    switch (brandId) {
      case 'burger':
        return menuItems.filter(i => ['starters', 'beverages'].includes(i.category) || i.name.toLowerCase().includes('chicken') || i.name.toLowerCase().includes('fish'));
      case 'pizza':
        return menuItems.filter(i => ['pizza', 'breads'].includes(i.category) || i.name.toLowerCase().includes('garlic'));
      case 'healthy':
        return menuItems.filter(i => ['salads', 'mains'].includes(i.category) && i.isVeg);
      case 'dessert':
        return menuItems.filter(i => ['desserts', 'beverages'].includes(i.category));
      default:
        return menuItems;
    }
  };

  const activeItems = getBrandItems(activeBrand.id);

  return (
    <div className={`${styles.page} ${activeBrand.themeClass}`}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Virtual Kitchens</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px', fontSize: 'var(--text-base)' }}>Browse multiple specialty brands inside a unified checkout ecosystem</p>
        </div>
      </div>

      {/* Brand Selection grid */}
      <div className={styles.brandGrid}>
        {brands.map(brand => (
          <div
            key={brand.id}
            className={`${styles.brandCard} ${activeBrand.id === brand.id ? styles.brandActive : ''}`}
            onClick={() => setActiveBrand(brand)}
            style={{
              borderColor: activeBrand.id === brand.id ? brand.accentColor : 'var(--border-primary)',
            }}
          >
            <div className={styles.brandLogo}>{brand.logo}</div>
            <span className={styles.brandName}>{brand.name}</span>
            <span className={styles.brandSub}>{brand.desc}</span>
          </div>
        ))}
      </div>

      {/* Brand menu container */}
      <div className={styles.menuContainer}>
        {/* Brand Banner */}
        <div
          className={styles.banner}
          style={{
            background: `linear-gradient(135deg, ${activeBrand.accentColor} 0%, rgba(9,9,11,0.9) 100%)`,
          }}
        >
          <div>
            <div className={styles.bannerTitle}>{activeBrand.name} Menu</div>
            <div className={styles.bannerDesc}>{activeBrand.desc}</div>
          </div>
          <div style={{ display: 'flex', gap: '16px', fontSize: 'var(--text-xs)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Star size={14} /> {activeBrand.rating}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Clock size={14} /> {activeBrand.deliveryTime}m ETA</span>
          </div>
        </div>

        {/* Items Grid */}
        <div className={styles.itemsGrid}>
          {activeItems.map(item => (
            <div key={item.id} className={styles.menuItem}>
              <div className={styles.menuItemHeader}>
                <span className={styles.menuItemName}>{item.name}</span>
                <span className={styles.menuItemPrice}>₹{item.price}</span>
              </div>
              <p className={styles.menuItemDesc}>{item.description}</p>
              <div style={{ display: 'flex', gap: '8px', fontSize: '10px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 2 }}><Clock size={10} /> {item.prepTime}m</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 2 }}><Flame size={10} /> {item.calories} cal</span>
              </div>
              <button
                className={styles.addBtn}
                onClick={() => addToCart({
                  id: item.id,
                  name: item.name,
                  price: item.price,
                  quantity: 1,
                  image: item.image,
                  brand: activeBrand.name,
                })}
                style={{
                  color: activeBrand.accentColor,
                  borderColor: activeBrand.accentColor,
                }}
              >
                Add from {activeBrand.name}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CloudKitchen;
