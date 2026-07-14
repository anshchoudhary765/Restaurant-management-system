import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Plus, Star, Clock, Flame, Leaf, Drumstick, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MenuItem } from '../../data/mockMenu';
import { getDishImage } from '../../utils/imageMapper';
import styles from './CustomerMenu.module.css';

const CATEGORIES = ['All', 'Starters', 'Mains', 'Desserts', 'Drinks', 'Veg', 'Non-Veg'];

const CustomerMenu: React.FC = () => {
  const { menuItems, cart, addToCart, updateCartQty } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Search query loaded from URL parameter or empty string
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  
  // Customization Dialog Modal
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [selectedVariant, setSelectedVariant] = useState<string>('');

  // Sync search state if URL search query changes
  useEffect(() => {
    const urlQuery = searchParams.get('search');
    if (urlQuery !== null && urlQuery !== search) {
      setSearch(urlQuery);
    }
  }, [searchParams]);

  // Handle Search Input Change
  const handleSearchChange = (val: string) => {
    setSearch(val);
    if (val.trim()) {
      setSearchParams({ search: val.trim() });
    } else {
      searchParams.delete('search');
      setSearchParams(searchParams);
    }
  };

  // Click Handler for Add to Cart
  const handleAddClick = (item: MenuItem) => {
    if (!item.available) return;

    if (item.addOns || item.variants) {
      setCustomizingItem(item);
      setSelectedAddons([]);
      setSelectedVariant(item.variants ? item.variants[0].name : '');
    } else {
      addToCart({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: 1,
        image: item.image,
      });
    }
  };

  // Confirm Customization Dialog
  const handleConfirmCustomization = () => {
    if (!customizingItem) return;
    
    const basePrice = customizingItem.price;
    const variantPrice = customizingItem.variants?.find(v => v.name === selectedVariant)?.price || basePrice;
    const addonsCost = selectedAddons.reduce((sum, ad) => {
      const matched = customizingItem.addOns?.find(a => a.name === ad);
      return sum + (matched ? matched.price : 0);
    }, 0);

    addToCart({
      id: `${customizingItem.id}-${selectedVariant}-${selectedAddons.join('-')}`,
      name: customizingItem.name,
      price: variantPrice + addonsCost,
      quantity: 1,
      image: customizingItem.image,
      customizations: [
        ...(selectedVariant ? [`Size: ${selectedVariant}`] : []),
        ...selectedAddons.map(a => `Add: ${a}`),
      ],
    });

    setCustomizingItem(null);
  };

  // Filter Items
  const filtered = menuItems.filter(item => {
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase()) || 
                        item.description.toLowerCase().includes(search.toLowerCase());
    
    if (activeCategory === 'All') return matchSearch;
    if (activeCategory === 'Veg') return matchSearch && item.isVeg;
    if (activeCategory === 'Non-Veg') return matchSearch && !item.isVeg;
    
    return matchSearch && item.category.toLowerCase() === activeCategory.toLowerCase();
  });

  // Calculate quantity of a menu item currently in cart
  const getCartQty = (itemId: string) => {
    return cart
      .filter(c => c.id === itemId || c.id.startsWith(`${itemId}-`))
      .reduce((sum, c) => sum + c.quantity, 0);
  };

  return (
    <div className={styles.menuPage}>
      {/* AI Recommendation Combo Banner */}
      <div className={`${styles.aiComboBanner} shadow-soft`}>
        <div className={styles.aiIconWrap}>
          <Sparkles size={18} />
        </div>
        <div className={styles.aiTextContent}>
          <div className={styles.aiComboTitle}>AI Chef Recommended Combo of the Day</div>
          <div className={styles.aiComboDesc}>Order Butter Chicken Bowl with Garlic Naan and Mango Lassi together & save 15%</div>
        </div>
        <button
          className={`${styles.aiComboCta} gradient-warm shadow-glow`}
          onClick={() => {
            addToCart({ id: 'M001', name: 'Butter Chicken Bowl', price: 350, quantity: 1, image: '🍛' });
            addToCart({ id: 'M009', name: 'Garlic Naan', price: 60, quantity: 1, image: '🫓' });
            addToCart({ id: 'M010', name: 'Mango Lassi', price: 120, quantity: 1, image: '🥭' });
          }}
        >
          Add Combo (₹450)
        </button>
      </div>

      {/* Control Actions (Search Box) */}
      <div className={styles.searchControls}>
        <div className={`${styles.searchBox} shadow-soft`}>
          <Search size={16} className={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search our delicious dishes..."
            value={search}
            onChange={e => handleSearchChange(e.target.value)}
            className={styles.searchInput}
          />
        </div>
      </div>

      {/* Categories Horizontal Bar */}
      <div className={styles.categoryBar}>
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`${styles.catBtn} ${activeCategory === cat ? styles.catBtnActive : ''} shadow-soft`}
          >
            {cat === 'Veg' && <Leaf className={styles.catIcon} size={13} />}
            {cat === 'Non-Veg' && <Drumstick className={styles.catIcon} size={13} />}
            {cat}
          </button>
        ))}
      </div>

      {/* Today's Menu Title */}
      <div className={styles.gridHeader}>
        <h2 className={styles.gridTitle}>Today's Specialties</h2>
        <span className={styles.gridCount}>{filtered.length} dishes</span>
      </div>

      {/* Menu Cards Grid */}
      <div className={styles.grid}>
        {filtered.map((item) => {
          const qty = getCartQty(item.id);
          const isSoldOut = !item.available;

          return (
            <article
              key={item.id}
              className={`${styles.card} ${isSoldOut ? styles.cardSoldOut : ''} shadow-soft`}
            >
              {/* Card visual wrapper */}
              <div className={styles.cardImgWrap}>
                {(() => {
                  const resolvedImage = getDishImage(item.name, item.image);
                  return resolvedImage ? (
                    <img src={resolvedImage} alt={item.name} className={styles.cardImg} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <span className={styles.cardEmoji}>{item.image || '🍛'}</span>
                  );
                })()}
                
                {/* Diet and category tags */}
                <div className={styles.cardVisualTags}>
                  <span
                    className={`${styles.dietDotOuter} ${item.isVeg ? styles.vegBorder : styles.nonVegBorder}`}
                    aria-label={item.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
                  >
                    <span className={`${styles.dietDotInner} ${item.isVeg ? styles.vegBg : styles.nonVegBg}`} />
                  </span>
                  <span className={styles.categoryBadge}>{item.category}</span>
                </div>

                {/* Sold out overlay */}
                {isSoldOut && (
                  <div className={styles.soldOutOverlay}>
                    <span className={styles.soldOutStamp}>Sold out</span>
                  </div>
                )}
              </div>

              {/* Card Body */}
              <div className={styles.cardBody}>
                <div className={styles.cardHeaderRow}>
                  <h3 className={styles.cardName}>{item.name}</h3>
                  <div className={styles.ratingBadge}>
                    <Star className={styles.ratingStar} size={12} />
                    <span>{item.rating}</span>
                  </div>
                </div>

                <p className={styles.cardDesc}>{item.description}</p>

                <div className={styles.cardMeta}>
                  <span className={styles.metaInfo}>
                    <Clock size={12} /> {item.prepTime} min
                  </span>
                  <span className={styles.metaInfo}>
                    <Flame size={12} /> {item.calories} cal
                  </span>
                </div>

                {/* Footer Action row */}
                <div className={styles.cardFooter}>
                  <span className={styles.cardPrice}>₹{item.price}</span>
                  {isSoldOut ? (
                    <button disabled className={styles.unavailableBtn}>
                      Unavailable
                    </button>
                  ) : (
                    <button
                      onClick={() => handleAddClick(item)}
                      className={`${styles.addBtn} ${qty > 0 ? styles.addedBtn : 'gradient-warm text-white shadow-glow'}`}
                    >
                      {qty > 0 ? (
                        <>Added · {qty}</>
                      ) : (
                        <>
                          <Plus size={14} style={{ marginRight: 2 }} /> Add
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className={styles.noResultsCard}>
          <div className={styles.noResultsIcon}>🔍</div>
          <p className={styles.noResultsTitle}>No dishes match your search</p>
          <p className={styles.noResultsSub}>Try clearing filters or check another keyword</p>
        </div>
      )}

      {/* Item Customizations Dialog Modal */}
      {customizingItem && (
        <div className={styles.dialogOverlay} onClick={() => setCustomizingItem(null)}>
          <div className={styles.dialog} onClick={e => e.stopPropagation()}>
            <div className={styles.dialogTitle}>Customize {customizingItem.name}</div>

            {/* Variants / Size Options */}
            {customizingItem.variants && (
              <div className={styles.modGroup}>
                <div className={styles.modGroupLabel}>Select Size</div>
                {customizingItem.variants.map(v => (
                  <label key={v.name} className={styles.modOption}>
                    <span className={styles.modOptionLeft}>
                      <input
                        type="radio"
                        name="variant"
                        checked={selectedVariant === v.name}
                        onChange={() => setSelectedVariant(v.name)}
                      />
                      <span className={styles.modOptionName}>{v.name}</span>
                    </span>
                    <span className={styles.modOptionPrice}>₹{v.price}</span>
                  </label>
                ))}
              </div>
            )}

            {/* Addons Checkbox Options */}
            {customizingItem.addOns && (
              <div className={styles.modGroup}>
                <div className={styles.modGroupLabel}>Add Extra Toppings</div>
                {customizingItem.addOns.map(a => {
                  const isChecked = selectedAddons.includes(a.name);
                  return (
                    <label key={a.name} className={styles.modOption}>
                      <span className={styles.modOptionLeft}>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {
                            setSelectedAddons(prev =>
                              isChecked ? prev.filter(x => x !== a.name) : [...prev, a.name]
                            );
                          }}
                        />
                        <span className={styles.modOptionName}>{a.name}</span>
                      </span>
                      <span className={styles.modOptionPrice}>+ ₹{a.price}</span>
                    </label>
                  );
                })}
              </div>
            )}

            {/* Action buttons */}
            <div className={styles.dialogFooter}>
              <button className={styles.cancelBtn} onClick={() => setCustomizingItem(null)}>
                Cancel
              </button>
              <button className={`${styles.confirmBtn} gradient-warm`} onClick={handleConfirmCustomization}>
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerMenu;
