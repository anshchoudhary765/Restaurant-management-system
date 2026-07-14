import React, { useState } from 'react';
import { ChefHat, Gift, Calculator, Sparkles, Send, Check } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import styles from './CateringGiftCards.module.css';

const CateringGiftCards: React.FC = () => {
  const { addToCart } = useApp();
  const location = useLocation();

  // Catering States
  const [guests, setGuests] = useState(25);
  const [tier, setTier] = useState<'standard' | 'gourmet' | 'royal'>('gourmet');
  const [service, setService] = useState<'buffet' | 'plated' | 'delivery'>('buffet');
  const [cateringSent, setCateringSent] = useState(false);

  // Gift Card States
  const [gcAmount, setGcAmount] = useState(1000);
  const [gcDesign, setGcDesign] = useState<'classic' | 'birthday' | 'thankyou'>('classic');
  const [gcRecipientName, setGcRecipientName] = useState('');
  const [gcRecipientEmail, setGcRecipientEmail] = useState('');
  const [gcNote, setGcNote] = useState('');

  // Routing checks to show either one
  const isCateringPath = location.pathname === '/catering';
  const isGiftCardsPath = location.pathname === '/gift-cards';
  const showCatering = isCateringPath || (!isCateringPath && !isGiftCardsPath);
  const showGiftCards = isGiftCardsPath || (!isCateringPath && !isGiftCardsPath);

  const gridStyle = (!showCatering || !showGiftCards)
    ? { gridTemplateColumns: '1fr', maxWidth: '650px', margin: '0 auto' }
    : undefined;

  // Catering Cost Calculator
  const getCateringPricePerPerson = () => {
    let base = 500; // standard
    if (tier === 'gourmet') base = 900;
    if (tier === 'royal') base = 1600;

    let serviceAdd = 100;
    if (service === 'plated') serviceAdd = 250;
    if (service === 'delivery') serviceAdd = 0;

    return base + serviceAdd;
  };

  const cateringPricePerPerson = getCateringPricePerPerson();
  const cateringSubtotal = cateringPricePerPerson * guests;
  const cateringGST = Math.round(cateringSubtotal * 0.18);
  const cateringTotal = cateringSubtotal + cateringGST;

  const handleCateringSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCateringSent(true);
    setTimeout(() => setCateringSent(false), 3000);
  };

  const handleAddGiftCardToCart = () => {
    if (!gcRecipientEmail || !gcRecipientName) {
      alert('Please fill recipient details!');
      return;
    }

    addToCart({
      id: `GIFT-${Date.now()}`,
      name: `Gift Card (${gcDesign.toUpperCase()})`,
      price: gcAmount,
      quantity: 1,
      image: '🎁',
      brand: 'RestaurantOS Gifts',
      customizations: [`For: ${gcRecipientName} (${gcRecipientEmail})`, `Note: ${gcNote}`],
    });

    setGcRecipientEmail('');
    setGcRecipientName('');
    setGcNote('');
    alert('Gift Card added to your cart!');
  };

  return (
    <div className={styles.page}>
      <div className={styles.grid} style={gridStyle}>
        {/* Catering Section */}
        {showCatering && (
          <div className={styles.panel}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: 36, height: 36, borderRadius: '8px', background: 'rgba(16,185,129,0.1)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ChefHat size={20} />
              </div>
              <div>
                <h2 className={styles.panelTitle}>Catering & Events</h2>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Tailored packages for weddings, corporate and private parties</span>
              </div>
            </div>

            <p className={styles.panelDesc}>
              Estimate your event catering package instantly and submit a quotation request to our management dashboard team.
            </p>

            {cateringSent ? (
              <div style={{ padding: '24px', background: 'var(--primary-subtle)', border: '1px solid var(--primary)', borderRadius: '12px', textAlign: 'center', animation: 'scaleIn var(--duration-normal) var(--ease-out)' }}>
                <Check size={32} color="var(--primary)" style={{ margin: '0 auto 8px' }} />
                <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>Quotation Requested!</div>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>Our events team will review and reply within 24 hours.</p>
              </div>
            ) : (
              <form onSubmit={handleCateringSubmit} className={styles.form} style={{ gap: '12px' }}>
                <div className={styles.formGroup}>
                  <label>Number of Guests</label>
                  <input className={styles.input} type="number" min="15" max="500" value={guests} onChange={e => setGuests(Number(e.target.value))} required />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className={styles.formGroup}>
                    <label>Package Tier</label>
                    <select className={styles.select} value={tier} onChange={e => setTier(e.target.value as any)}>
                      <option value="standard">Standard Feast (₹500/head)</option>
                      <option value="gourmet">Gourmet Fusion (₹900/head)</option>
                      <option value="royal">Royal Banquet (₹1600/head)</option>
                    </select>
                  </div>
                  <div className={styles.formGroup}>
                    <label>Service Style</label>
                    <select className={styles.select} value={service} onChange={e => setService(e.target.value as any)}>
                      <option value="buffet">Standard Buffet (+₹100)</option>
                      <option value="plated">Premium Plated (+₹250)</option>
                      <option value="delivery">Drop-off Delivery (+₹0)</option>
                    </select>
                  </div>
                </div>

                {/* Calculator breakdown */}
                <div className={styles.calculatorPreview}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '11px', color: 'var(--primary)', fontWeight: 600, marginBottom: 8 }}><Calculator size={12} /> Live Cost Estimate</div>
                  <div className={styles.previewRow}><span>Price per Person</span><span>₹{cateringPricePerPerson}</span></div>
                  <div className={styles.previewRow}><span>Subtotal ({guests} guests)</span><span>₹{cateringSubtotal.toLocaleString()}</span></div>
                  <div className={styles.previewRow}><span>GST Tax (18%)</span><span>₹{cateringGST.toLocaleString()}</span></div>
                  <div className={styles.previewRow} style={{ borderTop: '1px dashed var(--border-primary)', paddingTop: 8, marginTop: 8 }}><strong style={{ color: 'var(--text-primary)' }}>Estimated Total</strong><span className={styles.totalPrice}>₹{cateringTotal.toLocaleString()}</span></div>
                </div>

                <button type="submit" className={styles.submitBtn}>
                  Request Customized Quotation
                </button>
              </form>
            )}
          </div>
        )}

        {/* Gift Cards Section */}
        {showGiftCards && (
          <div className={styles.panel}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: 36, height: 36, borderRadius: '8px', background: 'rgba(139,92,246,0.1)', color: 'var(--purple-400)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Gift size={20} />
              </div>
              <div>
                <h2 className={styles.panelTitle}>Digital Gift Cards</h2>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Gift a premium culinary dining experience instantly</span>
              </div>
            </div>

            <p className={styles.panelDesc}>
              Choose card design templates, specify amount and custom greeting note, and send directly to their inbox checkout.
            </p>

            <div className={styles.form} style={{ gap: '12px' }}>
              {/* Card design selector */}
              <div className={styles.formGroup}>
                <label>Select Template Design</label>
                <div className={styles.cardDesignGrid}>
                  {([
                    { key: 'classic', label: 'Classic Gold' },
                    { key: 'birthday', label: 'Birthday Bash' },
                    { key: 'thankyou', label: 'Thank You' }
                  ] as const).map(design => (
                    <button
                      key={design.key}
                      type="button"
                      className={`${styles.cardDesignBtn} ${gcDesign === design.key ? styles.cardDesignActive : ''}`}
                      onClick={() => setGcDesign(design.key)}
                    >
                      {design.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Design Card Preview */}
              <div className={`${styles.cardPreviewCanvas} ${styles[gcDesign]}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <span style={{ fontSize: '20px', fontWeight: 800 }}>RestaurantOS</span>
                  <span style={{ fontSize: '24px' }}>🎁</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                  <div style={{ fontSize: '12px' }}>
                    {gcRecipientName ? `For: ${gcRecipientName}` : 'Recipient Name'}
                  </div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '20px', fontWeight: 900 }}>
                    ₹{gcAmount.toLocaleString()}
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className={styles.formGroup}>
                  <label>Amount (₹)</label>
                  <select className={styles.select} value={gcAmount} onChange={e => setGcAmount(Number(e.target.value))}>
                    {[500, 1000, 2000, 5000].map(val => (
                      <option key={val} value={val}>₹{val.toLocaleString()}</option>
                    ))}
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <label>Recipient Name</label>
                  <input className={styles.input} type="text" placeholder="Name" value={gcRecipientName} onChange={e => setGcRecipientName(e.target.value)} required />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>Recipient Email Address</label>
                <input className={styles.input} type="email" placeholder="friend@email.com" value={gcRecipientEmail} onChange={e => setGcRecipientEmail(e.target.value)} required />
              </div>

              <div className={styles.formGroup}>
                <label>Personal Message</label>
                <input className={styles.input} placeholder="Happy birthday! Enjoy a meal on me." value={gcNote} onChange={e => setGcNote(e.target.value)} />
              </div>

              <button type="button" className={styles.submitBtn} onClick={handleAddGiftCardToCart}>
                <Send size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 4 }} /> Add Gift Card to Cart
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CateringGiftCards;
