import React, { useState } from 'react';
import { BookOpen, Search, Plus, Edit, Trash2, Eye, EyeOff, Star, Clock, Flame, Award, Tag } from 'lucide-react';
import { menuCategories, MenuItem } from '../../data/mockMenu';
import { useApp } from '../../context/AppContext';
import { getDishImage } from '../../utils/imageMapper';

const getBadgeStyle = (badge: string) => {
  switch (badge) {
    case 'best-seller': return { background: 'rgba(234,179,8,0.1)', color: 'var(--yellow-400)' };
    case 'new': return { background: 'rgba(59,130,246,0.1)', color: 'var(--blue-400)' };
    case 'chef-special': return { background: 'rgba(139,92,246,0.1)', color: 'var(--purple-400)' };
    case 'spicy': return { background: 'rgba(239,68,68,0.1)', color: 'var(--red-400)' };
    default: return {};
  }
};

const MenuManagement: React.FC = () => {
  const { menuItems } = useApp();
  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = menuItems.filter(item => {
    const matchCat = activeCategory === 'all' || item.category === activeCategory;
    const matchSearch = !search || item.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div style={{ padding: 'var(--space-8)', animation: 'fadeIn var(--duration-slow) var(--ease-out)' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Menu Management</h1>
          <p className="page-subtitle" style={{ color: 'var(--text-secondary)', marginTop: '4px', fontSize: 'var(--text-base)' }}>Manage your food items, categories, and pricing</p>
        </div>
        <button style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', borderRadius: 'var(--radius-lg)', background: 'var(--primary)', color: 'white', fontWeight: 600, fontSize: 'var(--text-sm)', border: 'none', cursor: 'pointer', boxShadow: '0 0 20px var(--primary-glow)' }}>
          <Plus size={16} /> Add Item
        </button>
      </div>

      {/* Search + Categories */}
      <div style={{ display: 'flex', gap: 'var(--space-4)', marginBottom: 'var(--space-6)', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', background: 'var(--bg-card)', border: '1px solid var(--border-primary)', borderRadius: 'var(--radius-lg)', flex: '1', maxWidth: '320px' }}>
          <Search size={16} style={{ color: 'var(--text-muted)' }} />
          <input placeholder="Search menu items..." value={search} onChange={e => setSearch(e.target.value)} style={{ flex: 1, background: 'none', border: 'none', color: 'var(--text-primary)', fontSize: 'var(--text-sm)' }} />
        </div>
        <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', flex: 1 }}>
          <button onClick={() => setActiveCategory('all')} style={{ padding: '6px 14px', borderRadius: '9999px', fontSize: 'var(--text-sm)', fontWeight: 500, background: activeCategory === 'all' ? 'var(--primary-subtle)' : 'var(--bg-card)', color: activeCategory === 'all' ? 'var(--primary)' : 'var(--text-secondary)', border: `1px solid ${activeCategory === 'all' ? 'var(--primary)' : 'var(--border-primary)'}`, cursor: 'pointer', whiteSpace: 'nowrap' }}>All</button>
          {menuCategories.map(cat => (
            <button key={cat.id} onClick={() => setActiveCategory(cat.id)} style={{ padding: '6px 14px', borderRadius: '9999px', fontSize: 'var(--text-sm)', fontWeight: 500, background: activeCategory === cat.id ? 'var(--primary-subtle)' : 'var(--bg-card)', color: activeCategory === cat.id ? 'var(--primary)' : 'var(--text-secondary)', border: `1px solid ${activeCategory === cat.id ? 'var(--primary)' : 'var(--border-primary)'}`, cursor: 'pointer', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '6px' }}>
              {cat.icon} {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Menu Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 'var(--space-5)' }}>
        {filtered.map((item, idx) => (
          <div key={item.id} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-primary)', borderRadius: 'var(--radius-xl)', overflow: 'hidden', transition: 'all 0.25s', cursor: 'pointer', animationDelay: `${idx * 40}ms`, animation: 'fadeInUp var(--duration-slow) var(--ease-out) both' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-hover)'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-primary)'; (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'; }}>
            {/* Image / Emoji */}
            <div style={{ height: '120px', background: 'var(--bg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
              {(() => {
                const resolvedImage = getDishImage(item.name, item.image);
                return resolvedImage ? (
                  <img src={resolvedImage} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <span style={{ fontSize: '56px' }}>{item.image || '🍛'}</span>
                );
              })()}
              {/* Badges */}
              <div style={{ position: 'absolute', top: '8px', left: '8px', display: 'flex', gap: '4px' }}>
                {item.badges.map(badge => (
                  <span key={badge} style={{ ...getBadgeStyle(badge), fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '9999px', textTransform: 'capitalize' }}>
                    {badge.replace('-', ' ')}
                  </span>
                ))}
              </div>
              {/* Veg/Non-veg */}
              <div style={{ position: 'absolute', top: '8px', right: '8px', width: '16px', height: '16px', border: `2px solid ${item.isVeg ? 'var(--emerald-500)' : 'var(--red-500)'}`, borderRadius: '3px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: item.isVeg ? 'var(--emerald-500)' : 'var(--red-500)' }} />
              </div>
            </div>

            {/* Content */}
            <div style={{ padding: 'var(--space-4)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                <div>
                  <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '2px' }}>{item.name}</h3>
                  <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', lineHeight: '1.4', maxWidth: '200px' }}>{item.description.substring(0, 60)}...</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  {item.discountPrice ? (
                    <>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xl)', fontWeight: 800, color: 'var(--primary)' }}>₹{item.discountPrice}</span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textDecoration: 'line-through', display: 'block' }}>₹{item.price}</span>
                    </>
                  ) : (
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xl)', fontWeight: 800, color: 'var(--primary)' }}>₹{item.price}</span>
                  )}
                </div>
              </div>

              {/* Meta */}
              <div style={{ display: 'flex', gap: '12px', marginBottom: '12px', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}><Clock size={12} /> {item.prepTime}m</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}><Flame size={12} /> {item.calories} cal</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}><Star size={12} style={{ color: 'var(--yellow-400)' }} /> {item.rating}</span>
                <span>{item.totalOrders} orders</span>
              </div>

              {/* Footer */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: '4px' }}>
                  {item.tags.slice(0, 2).map(tag => (
                    <span key={tag} style={{ fontSize: '10px', padding: '2px 8px', borderRadius: '9999px', background: 'var(--glass-bg)', color: 'var(--text-muted)', border: '1px solid var(--border-primary)' }}>{tag}</span>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '4px' }}>
                  <button style={{ padding: '4px', borderRadius: 'var(--radius-sm)', color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer' }} title="Edit"><Edit size={14} /></button>
                  <button style={{ padding: '4px', borderRadius: 'var(--radius-sm)', color: item.available ? 'var(--emerald-400)' : 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer' }} title="Toggle Availability">{item.available ? <Eye size={14} /> : <EyeOff size={14} />}</button>
                </div>
              </div>

              {/* Stock status */}
              {!item.inStock && (
                <div style={{ marginTop: '8px', fontSize: '10px', fontWeight: 700, color: 'var(--red-400)', padding: '4px 8px', background: 'rgba(239,68,68,0.1)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>OUT OF STOCK</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MenuManagement;
