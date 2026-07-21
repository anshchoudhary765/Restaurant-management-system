import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CreditCard, ShoppingBag, MapPin, Trash2, ArrowRight, ShieldCheck, CheckCircle2, Minus, Plus, Wallet } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getDishImage } from '../../utils/imageMapper';
import styles from './Checkout.module.css';
import MockPaymentGateway from '../../components/payment/MockPaymentGateway';

type Step = 'cart' | 'address' | 'payment' | 'success';

const Checkout: React.FC = () => {
  const { cart, removeFromCart, updateCartQty, clearCart, addOrder, userProfile, currentUser, addLoyaltyPoints, redeemGiftCard, purchaseGiftCard, addWalletFunds } = useApp();
  const navigate = useNavigate();

  // Redirect guard: if user is not logged in, redirect to login
  useEffect(() => {
    if (!currentUser) {
      navigate('/login?redirect=/checkout');
    }
  }, [currentUser, navigate]);

  // Wizard Steps: 'cart' | 'address' | 'payment' | 'success'
  const [step, setStep] = useState<Step>('cart');

  // Input States
  const [name, setName] = useState(currentUser?.name || userProfile.name);
  const [phone, setPhone] = useState(currentUser?.phone || userProfile.phone);
  const [address, setAddress] = useState('Flat 402, Sunshine Residency, Bandra West');
  const [addressType, setAddressType] = useState<'Home' | 'Work' | 'Other'>('Home');
  const [payment, setPayment] = useState<'online' | 'cod' | 'wallet'>('online');
  const [coupon, setCoupon] = useState('');

  const hasGiftCard = cart.some(item => item.id.startsWith('GIFT-') || item.name.toLowerCase().includes('gift card'));

  useEffect(() => {
    if (hasGiftCard && payment !== 'online') {
      setPayment('online');
    }
  }, [hasGiftCard, payment]);
  const [discountPercent, setDiscountPercent] = useState(0);
  const [giftCardDiscount, setGiftCardDiscount] = useState(0);
  const [appliedGiftCardCode, setAppliedGiftCardCode] = useState<string | null>(null);
  const [purchasedGiftCardCodes, setPurchasedGiftCardCodes] = useState<string[]>([]);
  const [redeemPoints, setRedeemPoints] = useState(false);
  const [showPaymentGateway, setShowPaymentGateway] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null);

  // Sync inputs with user changes
  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name);
      setPhone(currentUser.phone);
    }
  }, [currentUser]);

  // Calculations
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = cartTotal > 499 || cartTotal === 0 ? 0 : 39;
  const couponDiscount = Math.round(cartTotal * (discountPercent / 100));
  
  // 10 points = ₹1
  const loyaltyPointsRedeemValue = redeemPoints ? Math.min(Math.floor(userProfile.loyaltyPoints / 10), cartTotal - couponDiscount - giftCardDiscount) : 0;
  
  const subtotalAfterDiscounts = cartTotal - couponDiscount - loyaltyPointsRedeemValue - giftCardDiscount;
  const taxes = Math.round(subtotalAfterDiscounts * 0.05);
  const grandTotal = Math.max(0, subtotalAfterDiscounts + deliveryFee + taxes);

  const handleApplyCoupon = async () => {
    const code = coupon.trim();
    if (!code) return;

    if (code.toUpperCase().startsWith('GC-')) {
      const res = await redeemGiftCard(code);
      if (res.success && res.amount) {
        setGiftCardDiscount(res.amount);
        setAppliedGiftCardCode(code);
        alert(`Gift Card of ₹${res.amount} applied successfully!`);
      } else {
        alert(res.error || 'Failed to apply gift card.');
      }
      return;
    }

    if (code.toUpperCase() === 'FIRST15') {
      setDiscountPercent(15);
      alert('15% discount applied!');
    } else if (code.toUpperCase() === 'VIP30' && userProfile.membership === 'platinum') {
      setDiscountPercent(30);
      alert('Platinum VIP 30% discount applied!');
    } else {
      alert('Invalid coupon or gift card code!');
    }
  };

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;

    if (payment === 'online') {
      setShowPaymentGateway(true);
      return;
    }

    if (payment === 'wallet') {
      if (userProfile.walletBalance < grandTotal) {
        alert('Insufficient wallet balance! Please add money to your wallet or select another payment option.');
        return;
      }
      await addWalletFunds(-grandTotal);
      processOrder('WALLET');
      return;
    }

    processOrder(null);
  };

  const processOrder = async (transactionId: string | null) => {
    const orderId = `ORD00${Date.now().toString().slice(-4)}`;
    const orderNumber = `#${Math.floor(1000 + Math.random() * 9000)}`;

    // Purchase Gift Cards in the cart
    const purchased: string[] = [];
    for (const item of cart) {
      if (item.id.startsWith('GIFT-') || item.name.toLowerCase().includes('gift card')) {
        const match = item.customizations?.[0]?.match(/For:\s*(.*?)\s*\((.*?)\)/);
        const recipientName = match ? match[1] : '';
        const recipientEmail = match ? match[2] : '';
        const note = item.customizations?.[1]?.replace('Note: ', '') || '';
        const designMatch = item.name.match(/\((.*?)\)/);
        const design = designMatch ? designMatch[1].toLowerCase() : 'classic';

        const gcCode = await purchaseGiftCard(item.price, design, recipientName, recipientEmail, note);
        if (gcCode) {
          purchased.push(gcCode);
        }
      }
    }
    if (purchased.length > 0) {
      setPurchasedGiftCardCodes(purchased);
    }

    let notesStr = transactionId ? `Paid via Online Gateway. Txn: ${transactionId}` : '';
    if (purchased.length > 0) {
      notesStr = `Gift Card Codes: ${purchased.join(', ')}. ${notesStr}`.trim();
    }

    const newOrder = {
      id: orderId,
      orderNumber,
      customer: { name, phone },
      customer_id: currentUser?.id || undefined,
      items: cart.map(c => ({ name: c.name, quantity: c.quantity, price: c.price, modifiers: c.customizations })),
      orderType: 'delivery' as const,
      status: 'pending' as const,
      priority: 'normal' as const,
      paymentStatus: payment === 'cod' ? 'unpaid' as const : 'paid' as const,
      paymentMethod: payment.toUpperCase(),
      total: grandTotal,
      tax: taxes,
      discount: couponDiscount + loyaltyPointsRedeemValue + giftCardDiscount,
      estimatedTime: 25,
      notes: notesStr || undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Complete redemption if a gift card was applied
    if (appliedGiftCardCode) {
      await redeemGiftCard(appliedGiftCardCode);
    }

    // Add to operational context state
    addOrder(newOrder);
    
    // Add loyalty points for customer spends (10% back in points)
    addLoyaltyPoints(Math.round(grandTotal * 0.1));

    // Deduct points from loyalty pool
    if (redeemPoints) {
      addLoyaltyPoints(-loyaltyPointsRedeemValue * 10);
    }

    setPlacedOrderId(orderId);
    clearCart();
    setStep('success');
    setShowPaymentGateway(false);
  };

  return (
    <div className={styles.page}>
      <header className={styles.checkoutHeader}>
        <h1 className={styles.pageTitle}>
          {step === 'success' ? 'Order Confirmed' : step === 'cart' ? 'Your Basket' : 'Checkout'}
        </h1>
        {step !== 'success' && (
          <div className={styles.progressBar}>
            {([
              { key: 'cart', label: 'Review Basket' },
              { key: 'address', label: 'Delivery Details' },
              { key: 'payment', label: 'Payment Method' }
            ] as const).map((s, idx) => (
              <div key={s.key} className={styles.progressStep}>
                <span
                  className={`${styles.stepNum} ${
                    step === s.key ? 'gradient-warm text-white shadow-glow' : styles.stepNumInactive
                  }`}
                >
                  {idx + 1}
                </span>
                <span className={step === s.key ? styles.stepLabelActive : styles.stepLabelInactive}>
                  {s.label}
                </span>
                {idx < 2 && <span className={styles.stepChevron}>›</span>}
              </div>
            ))}
          </div>
        )}
      </header>

      {/* SUCCESS CONFIRMATION STEP */}
      {step === 'success' && placedOrderId && (
        <div className={styles.successWrapper}>
          <div className={`${styles.successIconWrap} gradient-warm shadow-glow`}>
            <CheckCircle2 size={40} className="text-white" />
          </div>
          <h2 className={styles.successTitle}>Order Confirmed!</h2>
          <p className={styles.successText}>
            Thank you! Your order <span className={styles.successOrderHighlight}>{placedOrderId}</span> has been dispatched to the kitchen.
          </p>
          <div className={styles.successInfoCard}>
            <div className={styles.infoGroup}>
              <span className={styles.infoLabel}>Delivering to</span>
              <span className={styles.infoValue}>{address}</span>
            </div>
            <div className={styles.infoGroup}>
              <span className={styles.infoLabel}>Estimated Arrival</span>
              <span className={styles.infoValue}>25 – 30 minutes</span>
            </div>
          </div>

          {purchasedGiftCardCodes.length > 0 && (
            <div className={styles.successInfoCard} style={{ marginTop: '16px', background: 'rgba(139,92,246,0.06)', border: '1px dashed var(--purple-400)' }}>
              <div className={styles.infoGroup}>
                <span className={styles.infoLabel} style={{ color: 'var(--purple-600)', fontWeight: 'bold' }}>🎁 Purchased Gift Card Code(s)</span>
                <span className={styles.infoValue} style={{ fontSize: '16px', fontWeight: '800', fontFamily: 'var(--font-mono)', letterSpacing: '0.05em', color: 'var(--text-primary)' }}>
                  {purchasedGiftCardCodes.join(', ')}
                </span>
                <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  Please share these codes with the recipients so they can redeem them on checkout!
                </p>
              </div>
            </div>
          )}
          <div className={styles.successActions}>
            <button onClick={() => navigate(`/track/${placedOrderId}`)} className={`${styles.trackBtn} gradient-warm shadow-glow`}>
              Track Live Order
            </button>
            <Link to="/menu" className={styles.backCta}>
              Back to Menu
            </Link>
          </div>
        </div>
      )}

      {/* ACTIVE CHECKOUT LAYOUT */}
      {step !== 'success' && (
        <div className={styles.grid}>
          {/* LEFT SECTION (FORM WIZARD) */}
          <div className={styles.formContainer}>
            {/* STEP 1: BASKET PREVIEW */}
            {step === 'cart' && (
              <div className={styles.panel}>
                <h2 className={styles.panelTitle}>Basket Items</h2>
                {cart.length === 0 ? (
                  <div className={styles.emptyCartMsg}>
                    <ShoppingBag size={48} className={styles.emptyIcon} />
                    <p>Your checkout basket is empty</p>
                    <Link to="/menu" className={`${styles.browseBtn} gradient-warm`}>Browse Menu</Link>
                  </div>
                ) : (
                  <div className={styles.itemList}>
                    {cart.map(item => (
                      <div key={item.id} className={styles.checkoutItemCard}>
                        {(() => {
                          const resolvedImage = getDishImage(item.name, item.image);
                          return resolvedImage ? (
                            <img src={resolvedImage} alt={item.name} className={styles.checkoutItemImg} style={{ width: '54px', height: '54px', objectFit: 'cover', borderRadius: 'var(--radius-xl)' }} />
                          ) : (
                            <div className={styles.itemEmoji}>{item.image || '🍛'}</div>
                          );
                        })()}
                        <div className={styles.itemMeta}>
                          <h4 className={styles.itemName}>{item.name}</h4>
                          <span className={styles.itemPrice}>₹{item.price} each</span>
                          {item.customizations && item.customizations.length > 0 && (
                            <span className={styles.itemCustomization}>+ {item.customizations.join(', ')}</span>
                          )}
                        </div>
                        <div className={styles.itemControls}>
                          <div className={styles.qtyControl}>
                            <button className={styles.qtyBtn} onClick={() => updateCartQty(item.id, item.quantity - 1)}>
                              <Minus size={11} />
                            </button>
                            <span className={styles.qtyVal}>{item.quantity}</span>
                            <button className={styles.qtyBtn} onClick={() => updateCartQty(item.id, item.quantity + 1)}>
                              <Plus size={11} />
                            </button>
                          </div>
                          <span className={styles.itemTotal}>₹{item.price * item.quantity}</span>
                          <button className={styles.trashBtn} onClick={() => removeFromCart(item.id)}>
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* STEP 2: ADDRESS */}
            {step === 'address' && (
              <div className={styles.panel}>
                <h2 className={styles.panelTitle}>Delivery Details</h2>
                <div className={styles.formFields}>
                  <div className={styles.inputGroup}>
                    <label>Full Name</label>
                    <input
                      type="text"
                      className={styles.input}
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="Enter your name"
                      required
                    />
                  </div>
                  <div className={styles.inputGroup}>
                    <label>Phone Number</label>
                    <input
                      type="tel"
                      className={styles.input}
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      placeholder="Enter phone number"
                      required
                    />
                  </div>
                  <div className={styles.inputGroup}>
                    <label>Delivery Address</label>
                    <div className={styles.addressAreaWrap}>
                      <MapPin className={styles.addrPin} size={16} />
                      <textarea
                        className={styles.textarea}
                        value={address}
                        onChange={e => setAddress(e.target.value)}
                        rows={3}
                        placeholder="Enter full delivery address"
                        required
                      />
                    </div>
                  </div>
                  <div className={styles.presetsGrid}>
                    {(['Home', 'Work', 'Other'] as const).map(type => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setAddressType(type)}
                        className={`${styles.presetBtn} ${addressType === type ? styles.presetBtnActive : ''}`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
                <div className={styles.wizardButtons}>
                  <button type="button" onClick={() => setStep('cart')} className={styles.btnBack}>
                    Back
                  </button>
                  <button type="button" onClick={() => setStep('payment')} className={`${styles.btnNext} gradient-warm text-white shadow-glow`}>
                    Continue to Payment
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: PAYMENT */}
            {step === 'payment' && (
              <div className={styles.panel}>
                <h2 className={styles.panelTitle}>Select Payment Method</h2>
                <div className={styles.paymentOptions}>
                  {/* Option 1: Online */}
                  <label className={`${styles.paymentLabel} ${payment === 'online' ? styles.paymentSelected : ''}`}>
                    <input
                      type="radio"
                      name="payment-option"
                      checked={payment === 'online'}
                      onChange={() => setPayment('online')}
                      className={styles.radioInput}
                    />
                    <div className={`${styles.optionIconBox} ${payment === 'online' ? 'gradient-warm text-white' : ''}`}>
                      <CreditCard size={18} />
                    </div>
                    <div className={styles.optionText}>
                      <div className={styles.optionTitle}>Online Payment</div>
                      <div className={styles.optionDesc}>UPI, Credit/Debit Cards, NetBanking</div>
                    </div>
                  </label>

                  {/* Option 2: COD */}
                  {!hasGiftCard ? (
                    <label className={`${styles.paymentLabel} ${payment === 'cod' ? styles.paymentSelected : ''}`}>
                      <input
                        type="radio"
                        name="payment-option"
                        checked={payment === 'cod'}
                        onChange={() => setPayment('cod')}
                        className={styles.radioInput}
                      />
                      <div className={`${styles.optionIconBox} ${payment === 'cod' ? 'gradient-warm text-white' : ''}`}>
                        <Wallet size={18} />
                      </div>
                      <div className={styles.optionText}>
                        <div className={styles.optionTitle}>Cash on Delivery (COD)</div>
                        <div className={styles.optionDesc}>Pay in cash when order arrives at your door</div>
                      </div>
                    </label>
                  ) : (
                    <div className={styles.paymentLabel} style={{ opacity: 0.5, cursor: 'not-allowed' }}>
                      <div className={styles.optionIconBox}>
                        <Wallet size={18} />
                      </div>
                      <div className={styles.optionText}>
                        <div className={styles.optionTitle} style={{ color: 'var(--text-muted)' }}>Cash on Delivery (COD)</div>
                        <div className={styles.optionDesc}>Not available for digital gift card purchases</div>
                      </div>
                    </div>
                  )}

                  {/* Option 3: Wallet */}
                  <label className={`${styles.paymentLabel} ${payment === 'wallet' ? styles.paymentSelected : ''}`} style={userProfile.walletBalance < grandTotal ? { opacity: 0.6 } : {}}>
                    <input
                      type="radio"
                      name="payment-option"
                      checked={payment === 'wallet'}
                      onChange={() => setPayment('wallet')}
                      className={styles.radioInput}
                      disabled={userProfile.walletBalance < grandTotal}
                    />
                    <div className={`${styles.optionIconBox} ${payment === 'wallet' ? 'gradient-warm text-white' : ''}`}>
                      <Wallet size={18} style={{ color: payment === 'wallet' ? 'white' : 'var(--primary)' }} />
                    </div>
                    <div className={styles.optionText}>
                      <div className={styles.optionTitle}>Pay via Wallet</div>
                      <div className={styles.optionDesc}>
                        Deduct from balance (Available: ₹{userProfile.walletBalance})
                        {userProfile.walletBalance < grandTotal && ' - Insufficient Funds'}
                      </div>
                    </div>
                  </label>
                </div>

                <div className={styles.wizardButtons}>
                  <button type="button" onClick={() => setStep('address')} className={styles.btnBack}>
                    Back
                  </button>
                  <button type="button" onClick={handlePlaceOrder} className={`${styles.btnNext} gradient-warm text-white shadow-glow`}>
                    Place Order · ₹{grandTotal}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT SECTION (ORDER SUMMARY & COUPONS) */}
          <div className={styles.summaryContainer}>
            <div className={styles.panel}>
              <h2 className={styles.panelTitle}>Order Summary</h2>
              
              {/* Promo box */}
              <div className={styles.couponBox}>
                <input
                  type="text"
                  placeholder="PROMO CODE (e.g. FIRST15)"
                  value={coupon}
                  onChange={e => setCoupon(e.target.value)}
                  className={styles.couponInput}
                />
                <button type="button" onClick={handleApplyCoupon} className={styles.couponBtn}>
                  Apply
                </button>
              </div>

              {/* CRM Loyalty check */}
              {userProfile.loyaltyPoints > 0 && (
                <div className={styles.loyaltyRedeemBox}>
                  <label className={styles.loyaltyCheckLabel}>
                    <input
                      type="checkbox"
                      checked={redeemPoints}
                      onChange={e => setRedeemPoints(e.target.checked)}
                      className={styles.loyaltyCheckbox}
                    />
                    <span>
                      Redeem Points (Available: {userProfile.loyaltyPoints} pts = ₹{Math.floor(userProfile.loyaltyPoints / 10)})
                    </span>
                  </label>
                </div>
              )}

              {/* Price rows */}
              <div className={styles.totalsTable}>
                <div className={styles.totalRow}>
                  <span>Subtotal</span>
                  <span>₹{cartTotal}</span>
                </div>
                {couponDiscount > 0 && (
                  <div className={`${styles.totalRow} ${styles.discountText}`}>
                    <span>Promo Discount</span>
                    <span>- ₹{couponDiscount}</span>
                  </div>
                )}
                {loyaltyPointsRedeemValue > 0 && (
                  <div className={`${styles.totalRow} ${styles.discountText}`}>
                    <span>Loyalty Discount</span>
                    <span>- ₹{loyaltyPointsRedeemValue}</span>
                  </div>
                )}
                <div className={styles.totalRow}>
                  <span>Delivery Fee</span>
                  <span>{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</span>
                </div>
                <div className={styles.totalRow}>
                  <span>GST / CGST (5%)</span>
                  <span>₹{taxes}</span>
                </div>
                <div className={`${styles.totalRow} ${styles.grandTotalRow}`}>
                  <span>Grand Total</span>
                  <span className={styles.grandPrice}>₹{grandTotal}</span>
                </div>
              </div>

              {/* Complete Cta in summary panel */}
              {step === 'cart' && cart.length > 0 && (
                <button
                  type="button"
                  onClick={() => setStep('address')}
                  className={`${styles.submitCta} gradient-warm text-white shadow-glow`}
                >
                  Proceed to Checkout <ArrowRight size={16} />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {showPaymentGateway && (
        <MockPaymentGateway
          amount={grandTotal}
          onSuccess={(txnId) => processOrder(txnId)}
          onClose={() => setShowPaymentGateway(false)}
        />
      )}
    </div>
  );
};

export default Checkout;
