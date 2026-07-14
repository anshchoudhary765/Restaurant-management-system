import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Calendar, ShoppingBag, ArrowRight, Star, Sparkles, Trophy, Leaf, Drumstick, Search, Clock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getDishImage } from '../../utils/imageMapper';
import styles from './Home.module.css';

const Home: React.FC = () => {
  const { menuItems } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  
  const [stats, setStats] = useState({
    customers: 0,
    dishes: 0,
    rating: 0,
    load: 0,
  });

  useEffect(() => {
    // Count up animation
    const duration = 1000;
    const steps = 25;
    const interval = duration / steps;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      setStats({
        customers: Math.round((14200 / steps) * step),
        dishes: Math.round((48 / steps) * step),
        rating: Number(((4.9 / steps) * step).toFixed(1)),
        load: Math.round((58 / steps) * step),
      });

      if (step >= steps) {
        setStats({
          customers: 14200,
          dishes: 48,
          rating: 4.9,
          load: 58,
        });
        clearInterval(timer);
      }
    }, interval);

    return () => clearInterval(timer);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/menu?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const bestSellers = menuItems.filter(item => item.badges.includes('best-seller')).slice(0, 3);

  return (
    <div className={styles.home}>
      {/* Editorial Hero Banner */}
      <section className={`${styles.hero} gradient-hero border border-border/60 shadow-soft`}>
        <div className={styles.heroGrid}>
          <div className={styles.heroLeft}>
            <div className={styles.heroPromoTag}>
              <Sparkles className={styles.heroPromoIcon} /> Free delivery over ₹499
            </div>
            
            <h1 className={styles.heroTitle}>
              Chef-crafted meals,<br />
              <span className={styles.heroTitleHighlight}>
                delivered warm.
              </span>
            </h1>
            
            <p className={styles.heroDesc}>
              Explore a menu curated by pro chefs, cooked fresh in our cloud kitchen and at your door in under 30 minutes.
            </p>
            
            <form onSubmit={handleSearchSubmit} className={styles.searchForm}>
              <Search className={styles.searchIcon} />
              <input
                type="text"
                placeholder="Craving something? Try 'burger' or 'paneer'"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className={styles.searchInput}
              />
              <button type="submit" className={`${styles.searchBtn} gradient-warm shadow-glow`}>
                Search
              </button>
            </form>
          </div>

          <div className={styles.heroRight}>
            <div className={`${styles.heroPlatter} gradient-warm shadow-glow`}>
              <span className={styles.heroPlatterEmoji}>🍜</span>
              <div className={`${styles.platterTagLeft} shadow-soft`}>
                ⭐ 4.9 · 12k reviews
              </div>
              <div className={`${styles.platterTagRight} shadow-soft`}>
                🚀 22 min delivery
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Brand Values */}
      <section className={styles.values}>
        <div className={styles.valuesGrid}>
          <div className={styles.valueCard}>
            <span className={styles.valueIcon}>🌱</span>
            <h3 className={styles.valueTitle}>100% Organic Farms</h3>
            <p className={styles.valueDesc}>
              No additives or artificial colors. All greens, herbs, and spices are sourced directly from sustainable local crop networks.
            </p>
          </div>
          <div className={styles.valueCard}>
            <span className={styles.valueIcon}>🔥</span>
            <h3 className={styles.valueTitle}>Grill & Tandoor Craft</h3>
            <p className={styles.valueDesc}>
              Every strip of chicken, paneer, and bread is slow-roasted over real charcoal woodfire ovens for peak caramelized flavor.
            </p>
          </div>
          <div className={styles.valueCard}>
            <span className={styles.valueIcon}>⚡</span>
            <h3 className={styles.valueTitle}>Real-time Kitchen Sync</h3>
            <p className={styles.valueDesc}>
              Placed orders dispatch directly to chef KDS Kanban screens, providing precise ETA countdown tracking down to the minute.
            </p>
          </div>
        </div>
      </section>

      {/* Live Counter Stats */}
      <section className={styles.stats}>
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statNum}>{stats.customers.toLocaleString()}+</div>
            <div className={styles.statLabel}>Guests Served</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statNum}>{stats.dishes}</div>
            <div className={styles.statLabel}>Organic Bowls</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statNum} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
              {stats.rating} <Star size={20} fill="var(--yellow-400)" color="var(--yellow-400)" />
            </div>
            <div className={styles.statLabel}>Diners Rating</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statNum}>{stats.load}%</div>
            <div className={styles.statLabel}>Live Kitchen Load</div>
          </div>
        </div>
      </section>

      {/* Culinary Leaderboard Grid */}
      <section className={styles.featured}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionSubtitle}>Signature Selections</span>
          <h2 className={styles.sectionTitle}>Fresh Kitchen Specialties</h2>
        </div>

        <div className={styles.featuredGrid}>
          {bestSellers.map((item) => (
            <div key={item.id} className={`${styles.specialtyCard} shadow-soft`}>
              <div className={styles.specialtyImgWrap}>
                {(() => {
                  const resolvedImage = getDishImage(item.name, item.image);
                  return resolvedImage ? (
                    <img src={resolvedImage} alt={item.name} className={styles.specialtyImg} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <span className={styles.specialtyEmoji}>{item.image || '🍲'}</span>
                  );
                })()}
                <div className={styles.specialtyDietIndicator}>
                  <span
                    style={{
                      display: 'grid',
                      height: '20px',
                      width: '20px',
                      placeItems: 'center',
                      borderRadius: '4px',
                      border: `2px solid ${item.isVeg ? 'var(--status-success)' : 'var(--status-danger)'}`,
                      background: 'white',
                    }}
                  >
                    <span
                      style={{
                        height: '8px',
                        width: '8px',
                        borderRadius: '55%',
                        background: item.isVeg ? 'var(--status-success)' : 'var(--status-danger)',
                      }}
                    />
                  </span>
                </div>
              </div>
              <div className={styles.specialtyBody}>
                <div className={styles.specialtyHeaderRow}>
                  <h3 className={styles.specialtyName}>{item.name}</h3>
                  <span className={styles.specialtyPrice}>₹{item.price}</span>
                </div>
                <p className={styles.specialtyDesc}>
                  {item.description}
                </p>
                <div className={styles.specialtyFooter}>
                  <span className={styles.specialtyMeta}>
                    <Clock size={12} style={{ marginRight: 4 }} /> {item.prepTime} min
                  </span>
                  <Link to="/menu" className={styles.addCtaLink}>
                    Order Now <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Promotion Footer Banner */}
      <section className={styles.banner}>
        <div className={styles.bannerContent}>
          <span className={styles.sectionSubtitle}>
            <Trophy size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 4 }} /> Rewards Program
          </span>
          <h2 className={styles.bannerTitle}>Earn Free Bowls & Drinks</h2>
          <p className={styles.bannerText}>
            Sign up for the Club Rewards tier. Get 100 points instantly upon registration. Earn 10 points for every ₹100 spent and redeem them for free guacamole, tacos, or custom beverages.
          </p>
          <Link to="/user/dashboard" className={`${styles.joinBtn} gradient-warm shadow-glow`}>
            Join Club Rewards
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
