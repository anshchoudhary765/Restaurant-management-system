import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Minus, ShoppingBag, Heart, Star, ChevronDown, Check, ShieldAlert } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getDishImage } from '../../utils/imageMapper';
import styles from './FoodDetails.module.css';

const FoodDetails: React.FC = () => {
  const { itemId } = useParams();
  const { menuItems, addToCart } = useApp();
  const navigate = useNavigate();

  const item = menuItems.find(i => i.id === itemId);

  // States
  const [qty, setQty] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState(item?.variants ? item.variants[0].name : '');
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [accordionOpen, setAccordionOpen] = useState<string | null>('nutrition');

  if (!item) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <h2>Item not found</h2>
        <Link to="/menu">Back to Menu</Link>
      </div>
    );
  }

  const basePrice = item.price;
  const variantPrice = item.variants?.find(v => v.name === selectedVariant)?.price || basePrice;
  const addonsCost = selectedAddons.reduce((sum, ad) => {
    const matched = item.addOns?.find(a => a.name === ad);
    return sum + (matched ? matched.price : 0);
  }, 0);
  const finalPricePerUnit = variantPrice + addonsCost;

  const handleAddToCart = () => {
    addToCart({
      id: `${item.id}-${selectedVariant}-${selectedAddons.join('-')}`,
      name: item.name,
      price: finalPricePerUnit,
      quantity: qty,
      image: item.image,
      customizations: [
        ...(selectedVariant ? [`Size: ${selectedVariant}`] : []),
        ...selectedAddons.map(a => `Add: ${a}`),
      ],
    });
    navigate('/menu');
  };

  const toggleAccordion = (tab: string) => {
    setAccordionOpen(prev => prev === tab ? null : tab);
  };

  return (
    <div className={styles.page}>
      <Link to="/menu" className={styles.backLink}>
        <ArrowLeft size={16} /> Back to menu
      </Link>

      <div className={styles.grid}>
        {/* Gallery */}
        <div className={styles.gallery}>
          <div className={styles.galleryMain}>
            {(() => {
              const resolvedImage = getDishImage(item.name, item.image);
              return resolvedImage ? (
                <img src={resolvedImage} alt={item.name} className={styles.galleryMainImg} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'var(--radius-2xl)' }} />
              ) : (
                <span style={{ fontSize: '120px' }}>{item.image || '🍲'}</span>
              );
            })()}
          </div>
        </div>

        {/* Info */}
        <div className={styles.info}>
          <div className={styles.titleRow}>
            <h1 className={styles.title}>{item.name}</h1>
            <span className={styles.price}>₹{finalPricePerUnit * qty}</span>
          </div>

          <div className={styles.badges}>
            {item.isVeg ? (
              <span style={{ fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '4px', background: 'rgba(16,185,129,0.1)', color: 'var(--emerald-400)' }}>VEG</span>
            ) : (
              <span style={{ fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '4px', background: 'rgba(239,68,68,0.1)', color: 'var(--red-400)' }}>NON-VEG</span>
            )}
            <span style={{ fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '4px', background: 'var(--glass-bg)', color: 'var(--text-muted)' }}>
              ★ {item.rating} Rating
            </span>
          </div>

          <p className={styles.desc}>{item.description}</p>

          {/* Customizations panel */}
          <div className={styles.customizer}>
            {item.variants && (
              <div className={styles.customizerGroup}>
                <span className={styles.groupLabel}>Choose Variant Size</span>
                {item.variants.map(v => (
                  <label key={v.name} className={styles.radioOption}>
                    <span>
                      <input
                        type="radio"
                        name="variantSize"
                        checked={selectedVariant === v.name}
                        onChange={() => setSelectedVariant(v.name)}
                      />
                      {v.name}
                    </span>
                    <span style={{ fontFamily: 'var(--font-mono)' }}>₹{v.price}</span>
                  </label>
                ))}
              </div>
            )}

            {item.addOns && (
              <div className={styles.customizerGroup}>
                <span className={styles.groupLabel}>Add Optional Extras</span>
                {item.addOns.map(addon => (
                  <label key={addon.name} className={styles.checkboxOption}>
                    <span>
                      <input
                        type="checkbox"
                        checked={selectedAddons.includes(addon.name)}
                        onChange={(e) => {
                          setSelectedAddons(prev =>
                            e.target.checked
                              ? [...prev, addon.name]
                              : prev.filter(a => a !== addon.name)
                          );
                        }}
                      />
                      {addon.name}
                    </span>
                    <span style={{ fontFamily: 'var(--font-mono)' }}>+ ₹{addon.price}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Purchase Actions */}
          <div className={styles.actions}>
            <div className={styles.qtyBox}>
              <button className={styles.qtyBtn} onClick={() => setQty(prev => Math.max(1, prev - 1))}>
                <Minus size={14} />
              </button>
              <span className={styles.qtyValue}>{qty}</span>
              <button className={styles.qtyBtn} onClick={() => setQty(prev => prev + 1)}>
                <Plus size={14} />
              </button>
            </div>

            <button className={styles.addBtn} onClick={handleAddToCart}>
              <ShoppingBag size={18} />
              Add to Basket (₹{finalPricePerUnit * qty})
            </button>
          </div>

          {/* Accordion Sheets (Nutrition, Allergens) */}
          <div className={styles.accordions}>
            {/* Nutrition */}
            <div className={styles.accordion}>
              <div className={styles.accordionHeader} onClick={() => toggleAccordion('nutrition')}>
                <span>Nutrition Facts</span>
                <ChevronDown size={16} style={{ transform: accordionOpen === 'nutrition' ? 'rotate(180deg)' : 'rotate(0)' }} />
              </div>
              {accordionOpen === 'nutrition' && (
                <div className={styles.accordionContent}>
                  <div className={styles.nutritionGrid}>
                    <div>
                      <div className={styles.nutritionVal}>{item.calories}</div>
                      <div className={styles.nutritionLabel}>Calories</div>
                    </div>
                    <div>
                      <div className={styles.nutritionVal}>32g</div>
                      <div className={styles.nutritionLabel}>Protein</div>
                    </div>
                    <div>
                      <div className={styles.nutritionVal}>55g</div>
                      <div className={styles.nutritionLabel}>Carbs</div>
                    </div>
                    <div>
                      <div className={styles.nutritionVal}>14g</div>
                      <div className={styles.nutritionLabel}>Fat</div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Allergens */}
            <div className={styles.accordion}>
              <div className={styles.accordionHeader} onClick={() => toggleAccordion('allergens')}>
                <span>Allergens Warning</span>
                <ChevronDown size={16} style={{ transform: accordionOpen === 'allergens' ? 'rotate(180deg)' : 'rotate(0)' }} />
              </div>
              {accordionOpen === 'allergens' && (
                <div className={styles.accordionContent} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--orange-400)' }}>
                  <ShieldAlert size={18} />
                  <span>Contains gluten, dairy, and traces of nuts. Prepared in a facility handling egg products.</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FoodDetails;
