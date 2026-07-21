import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ClipboardList, ChefHat, Bike, Home, Phone, Timer, ArrowLeft, Mail, QrCode, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import styles from './LiveTracking.module.css';

const LiveTracking: React.FC = () => {
  const { orderId } = useParams();
  const { orders, updateOrderStatus, giftCards } = useApp();

  const order = orders.find(o => o.id === orderId);

  // ETA timer count down simulation
  const [eta, setEta] = useState(35);
  const [riderProgress, setRiderProgress] = useState(0);

  useEffect(() => {
    if (!order) return;
    const interval = setInterval(() => {
      setEta(prev => Math.max(0, prev - 1));
    }, 60000);
    return () => clearInterval(interval);
  }, [order]);

  useEffect(() => {
    if (!order) return;

    if (order.status === 'completed') {
      setRiderProgress(100);
      return;
    }

    if (order.status === 'ready') {
      // Animate rider along the route
      const interval = setInterval(() => {
        setRiderProgress(prev => {
          if (prev >= 100) return 0; // loops for mock delivery simulation
          return prev + 5;
        });
      }, 1000);
      return () => clearInterval(interval);
    } else {
      setRiderProgress(0);
    }
  }, [order?.status]);

  if (!order) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <h2>Order not found</h2>
        <Link to="/menu">Back to Menu</Link>
      </div>
    );
  }

  // Determine stage of tracking based on orders context status
  const statuses = ['pending', 'accepted', 'preparing', 'ready', 'completed'];
  const currentIdx = statuses.indexOf(order.status);

  const getStepClass = (stepStatus: string) => {
    const stepIdx = statuses.indexOf(stepStatus);
    if (stepIdx === currentIdx) return styles.stepActive;
    if (stepIdx < currentIdx) return styles.stepComplete;
    return '';
  };

  // Restaurant: left: 20%, top: 35%
  // Home: left: 75%, top: 75%
  const startLeft = 20;
  const startTop = 35;
  const endLeft = 75;
  const endTop = 75;

  const isDigital = order.items.some(item => item.name.toLowerCase().includes('gift card'));

  // Extract gift card codes if they are saved in order.notes
  // e.g. "Gift Card Codes: GC-A1B2C3D4, GC-E5F6G7H8. Paid..."
  const codesMatch = order.notes?.match(/Gift Card Codes:\s*([A-Z0-9-,\s]+)\./i);
  const voucherCodes = codesMatch 
    ? codesMatch[1].split(',').map(c => c.trim()) 
    : [];

  return (
    <div className={styles.page}>
      <Link to="/menu" className={styles.backLink}>
        <ArrowLeft size={16} /> Back to menu
      </Link>

      <div className="page-header">
        <div>
          <h1 className="page-title">Live Order Tracker</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px', fontSize: 'var(--text-base)' }}>Order {order.orderNumber} is synchronized in real time</p>
        </div>
      </div>

      <div className={styles.grid}>
        {/* Tracking Details */}
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>Order Status</h2>

          {/* Time widget */}
          <div style={{ display: 'flex', gap: '16px', padding: '16px', background: 'var(--bg-primary)', borderRadius: '8px', marginBottom: '24px', alignItems: 'center' }}>
            <Timer size={24} style={{ color: 'var(--orange-400)' }} />
            <div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                {isDigital ? 'Estimated Email Delivery' : 'Estimated Delivery Arrival'}
              </div>
              <div style={{ fontSize: 'var(--text-xl)', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>
                {isDigital ? 'Instant Processing' : `${eta} Minutes remaining`}
              </div>
            </div>
          </div>

          {/* Timeline steps */}
          {isDigital ? (
            <div className={styles.timeline}>
              <div className={`${styles.step} ${getStepClass('pending')}`}>
                <div className={styles.dot} />
                <div className={styles.stepIcon}><ClipboardList size={16} /></div>
                <div className={styles.stepInfo}>
                  <div className={styles.stepTitle}>Payment Confirmed</div>
                  <div className={styles.stepDesc}>Your online payment has been securely verified</div>
                </div>
              </div>

              <div className={`${styles.step} ${getStepClass('preparing')}`}>
                <div className={styles.dot} />
                <div className={styles.stepIcon}><QrCode size={16} /></div>
                <div className={styles.stepInfo}>
                  <div className={styles.stepTitle}>Voucher Activated</div>
                  <div className={styles.stepDesc}>Unique gift card code generated and registered in DB</div>
                </div>
              </div>

              <div className={`${styles.step} ${getStepClass('completed')}`}>
                <div className={styles.dot} />
                <div className={styles.stepIcon}><Mail size={16} /></div>
                <div className={styles.stepInfo}>
                  <div className={styles.stepTitle}>Email Delivered</div>
                  <div className={styles.stepDesc}>Voucher details delivered to recipient inbox!</div>
                </div>
              </div>
            </div>
          ) : (
            <div className={styles.timeline}>
              <div className={`${styles.step} ${getStepClass('pending')}`}>
                <div className={styles.dot} />
                <div className={styles.stepIcon}><ClipboardList size={16} /></div>
                <div className={styles.stepInfo}>
                  <div className={styles.stepTitle}>Order Placed</div>
                  <div className={styles.stepDesc}>Waiting for chef team to accept booking request</div>
                </div>
              </div>

              <div className={`${styles.step} ${getStepClass('preparing')}`}>
                <div className={styles.dot} />
                <div className={styles.stepIcon}><ChefHat size={16} /></div>
                <div className={styles.stepInfo}>
                  <div className={styles.stepTitle}>Preparing & Cooking</div>
                  <div className={styles.stepDesc}>Tandoor ovens heating up. Chef is crafting the items</div>
                </div>
              </div>

              <div className={`${styles.step} ${getStepClass('ready')}`}>
                <div className={styles.dot} />
                <div className={styles.stepIcon}><Bike size={16} /></div>
                <div className={styles.stepInfo}>
                  <div className={styles.stepTitle}>Out for Delivery</div>
                  <div className={styles.stepDesc}>Allocated rider has picked up parcel and is navigating</div>
                </div>
              </div>

              <div className={`${styles.step} ${getStepClass('completed')}`}>
                <div className={styles.dot} />
                <div className={styles.stepIcon}><Home size={16} /></div>
                <div className={styles.stepInfo}>
                  <div className={styles.stepTitle}>Delivered</div>
                  <div className={styles.stepDesc}>Enjoy your hot delicious meal!</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Live Simulator Map/Voucher Panel */}
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>{isDigital ? 'Digital Voucher Status' : 'GPS Delivery Route'}</h2>
          
          {isDigital ? (
            <div className={styles.mapCard} style={{ display: 'flex', flexDirection: 'column', padding: '24px', alignItems: 'center', justifyContent: 'center', background: 'radial-gradient(circle at top right, var(--bg-secondary), var(--bg-card))', minHeight: '300px', textAlign: 'center', gap: '20px' }}>
              <div style={{ fontSize: '64px' }}>🎁</div>
              
              <div style={{ maxWidth: '80%' }}>
                <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: 'var(--text-primary)', marginBottom: '8px' }}>E-Voucher Confirmed</h3>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  This is a digital purchase. Your voucher code is active and stored securely in the database. Details have been dispatched instantly to the recipient email.
                </p>
              </div>

              {/* Display voucher details */}
              <div style={{ width: '100%', background: 'var(--bg-primary)', border: '1px dashed var(--border-primary)', borderRadius: '8px', padding: '16px', marginTop: '12px' }}>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>Voucher Items Purchased</div>
                {order.items.map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 'var(--text-sm)', marginBottom: idx < order.items.length - 1 ? '6px' : '0' }}>
                    <span style={{ fontWeight: 'semibold', color: 'var(--text-primary)' }}>{item.name} (x{item.quantity})</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 'bold', color: 'var(--primary)' }}>₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>

              {/* Display voucher codes */}
              {voucherCodes.length > 0 && (
                <div style={{ width: '100%', background: 'rgba(16, 185, 129, 0.06)', border: '1px solid rgba(16, 185, 129, 0.15)', borderRadius: '8px', padding: '16px', marginTop: '12px', textAlign: 'left' }}>
                  <div style={{ fontSize: '11px', color: 'var(--status-success)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>Your Activated Voucher Codes</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {voucherCodes.map((code, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-primary)', padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--border-primary)' }}>
                        <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 'bold', fontSize: '15px', color: 'var(--text-primary)', letterSpacing: '0.05em' }}>{code}</span>
                        <button 
                          onClick={() => {
                            navigator.clipboard.writeText(code);
                            alert('Code copied to clipboard!');
                          }} 
                          style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer', padding: '4px' }}
                        >
                          Copy Code
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <div className={styles.mapCard}>
                <div className={styles.mapCanvas} style={{ position: 'relative', overflow: 'hidden' }}>
                  {/* Simulated route SVG path */}
                  <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 1 }}>
                    <line 
                      x1="20%" y1="35%" 
                      x2="75%" y2="75%" 
                      stroke="var(--border-primary)" 
                      strokeWidth="2" 
                      strokeDasharray="4 4" 
                    />
                    {(order.status === 'ready' || order.status === 'completed') && (
                      <line 
                        x1="20%" y1="35%" 
                        x2={`${startLeft + ((endLeft - startLeft) * riderProgress) / 100}%`} 
                        y2={`${startTop + ((endTop - startTop) * riderProgress) / 100}%`} 
                        stroke="var(--primary)" 
                        strokeWidth="3" 
                        strokeDasharray="4 4" 
                      />
                    )}
                  </svg>

                  {/* Simulated driver / destination nodes */}
                  <div style={{ position: 'absolute', top: '35%', left: '20%', fontSize: '24px', zIndex: 5, transform: 'translate(-50%, -50%)' }}>🏢</div> {/* Restaurant */}
                  <div style={{ position: 'absolute', top: '23%', left: '20%', background: 'var(--primary)', color: 'white', fontSize: '9px', padding: '2px 6px', borderRadius: 4, fontWeight: 700, zIndex: 5, transform: 'translateX(-50%)' }}>Kitchen</div>

                  <div style={{ position: 'absolute', top: '75%', left: '75%', fontSize: '24px', zIndex: 5, transform: 'translate(-50%, -50%)' }}>🏡</div> {/* Home */}
                  <div style={{ position: 'absolute', top: '85%', left: '75%', background: 'var(--blue-500)', color: 'white', fontSize: '9px', padding: '2px 6px', borderRadius: 4, fontWeight: 700, zIndex: 5, transform: 'translateX(-50%)' }}>Me</div>

                  {(order.status === 'ready' || order.status === 'completed') && (
                    <div style={{
                      position: 'absolute',
                      top: `${startTop + ((endTop - startTop) * riderProgress) / 100}%`,
                      left: `${startLeft + ((endLeft - startLeft) * riderProgress) / 100}%`,
                      fontSize: '24px',
                      transition: 'top 1000ms linear, left 1000ms linear',
                      zIndex: 10,
                      transform: 'translate(-50%, -50%)'
                    }}>
                      🛵
                    </div>
                  )}
                </div>
              </div>

              {/* Rider contact box */}
              {currentIdx >= 3 && (
                <div className={styles.driverInfo}>
                  <div className={styles.driverAvatar}>🛵</div>
                  <div>
                    <div className={styles.driverName}>Deepa Nair</div>
                    <div className={styles.driverPhone}>Delivery Rider • Zomato Partner</div>
                  </div>
                  <button className={styles.callBtn} onClick={() => alert('Dialing Rider: +91 98765 88888')}>
                    <Phone size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 4 }} /> Call
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default LiveTracking;
