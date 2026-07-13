import React, { useState } from 'react';
import { X, CreditCard, Smartphone, Lock, ShieldCheck } from 'lucide-react';
import styles from './MockPaymentGateway.module.css';

interface MockPaymentGatewayProps {
  amount: number;
  onSuccess: (transactionId: string) => void;
  onClose: () => void;
}

const MockPaymentGateway: React.FC<MockPaymentGatewayProps> = ({ amount, onSuccess, onClose }) => {
  const [method, setMethod] = useState<'card' | 'upi'>('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [upiId, setUpiId] = useState('');
  
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '');
    const formatted = val.match(/.{1,4}/g)?.join(' ') || val;
    setCardNumber(formatted.slice(0, 19));
  };
  
  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.length >= 2) {
      val = `${val.slice(0, 2)}/${val.slice(2, 4)}`;
    }
    setExpiry(val.slice(0, 5));
  };

  const handlePay = () => {
    setIsProcessing(true);
    
    // Simulate network delay
    setTimeout(() => {
      setIsProcessing(false);
      const fakeTxnId = `TXN_${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      onSuccess(fakeTxnId);
    }, 2500);
  };
  
  const isFormValid = () => {
    if (method === 'card') {
      return cardNumber.length === 19 && expiry.length === 5 && cvv.length >= 3;
    } else {
      return upiId.length > 3 && upiId.includes('@');
    }
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.brandWrap}>
            <div className={`${styles.logoBox} gradient-warm`}>🍽️</div>
            <div>
              <h3 className={styles.merchantName}>RestaurantOS Online</h3>
              <p className={styles.amount}>Pay ₹{amount.toFixed(2)}</p>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={onClose} disabled={isProcessing}>
            <X size={20} />
          </button>
        </div>
        
        {/* Body */}
        <div className={styles.body}>
          {/* Method Tabs */}
          <div className={styles.tabs}>
            <button 
              className={`${styles.tabBtn} ${method === 'card' ? styles.active : ''}`}
              onClick={() => setMethod('card')}
              disabled={isProcessing}
            >
              <CreditCard size={18} /> Card
            </button>
            <button 
              className={`${styles.tabBtn} ${method === 'upi' ? styles.active : ''}`}
              onClick={() => setMethod('upi')}
              disabled={isProcessing}
            >
              <Smartphone size={18} /> UPI
            </button>
          </div>
          
          {/* Form Content */}
          {method === 'card' ? (
            <div>
              <div className={styles.formGroup}>
                <label>Card Number</label>
                <div className={styles.inputWrap}>
                  <CreditCard size={18} className={styles.inputIcon} />
                  <input 
                    type="text" 
                    className={styles.input} 
                    placeholder="0000 0000 0000 0000"
                    value={cardNumber}
                    onChange={handleCardNumberChange}
                    disabled={isProcessing}
                  />
                </div>
              </div>
              <div className={styles.row}>
                <div className={styles.formGroup}>
                  <label>Expiry (MM/YY)</label>
                  <input 
                    type="text" 
                    className={styles.input} 
                    style={{ paddingLeft: '14px' }}
                    placeholder="MM/YY"
                    value={expiry}
                    onChange={handleExpiryChange}
                    disabled={isProcessing}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>CVV</label>
                  <div className={styles.inputWrap}>
                    <Lock size={18} className={styles.inputIcon} />
                    <input 
                      type="password" 
                      className={styles.input} 
                      placeholder="123"
                      maxLength={4}
                      value={cvv}
                      onChange={e => setCvv(e.target.value.replace(/\D/g, ''))}
                      disabled={isProcessing}
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div>
              <div className={styles.upiGrid}>
                <button className={`${styles.upiAppBtn} ${upiId === 'example@okicici' ? styles.active : ''}`} onClick={() => setUpiId('example@okicici')} disabled={isProcessing}>
                  <div className={styles.upiIcon} style={{ background: '#f8fafc' }}>📱</div>
                  GPay
                </button>
                <button className={`${styles.upiAppBtn} ${upiId === 'example@ybl' ? styles.active : ''}`} onClick={() => setUpiId('example@ybl')} disabled={isProcessing}>
                  <div className={styles.upiIcon} style={{ background: '#f8fafc' }}>🅿️</div>
                  PhonePe
                </button>
              </div>
              <div className={styles.formGroup}>
                <label>Or enter UPI ID manually</label>
                <input 
                  type="text" 
                  className={styles.input} 
                  style={{ paddingLeft: '14px' }}
                  placeholder="username@bank"
                  value={upiId}
                  onChange={e => setUpiId(e.target.value)}
                  disabled={isProcessing}
                />
              </div>
            </div>
          )}
          
          <button 
            className={`${styles.payBtn} gradient-warm`}
            onClick={handlePay}
            disabled={!isFormValid() || isProcessing}
          >
            {isProcessing ? (
              <>
                <div className={styles.spinner}></div>
                Processing...
              </>
            ) : (
              `Pay ₹${amount.toFixed(2)} Securely`
            )}
          </button>
          
          <div className={styles.secureBadge}>
            <ShieldCheck size={14} /> Payments are 100% secure and encrypted
          </div>
        </div>
      </div>
    </div>
  );
};

export default MockPaymentGateway;
