import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ClipboardList, ChefHat, Bike, Home, Phone, Timer, ArrowLeft } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import styles from './LiveTracking.module.css';

const LiveTracking: React.FC = () => {
  const { orderId } = useParams();
  const { orders, updateOrderStatus } = useApp();

  const order = orders.find(o => o.id === orderId);

  // ETA timer count down simulation
  const [eta, setEta] = useState(35);

  useEffect(() => {
    if (!order) return;
    const interval = setInterval(() => {
      setEta(prev => Math.max(0, prev - 1));
    }, 60000);
    return () => clearInterval(interval);
  }, [order]);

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
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Estimated Delivery Arrival</div>
              <div style={{ fontSize: 'var(--text-xl)', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>{eta} Minutes remaining</div>
            </div>
          </div>

          {/* Timeline steps */}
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
        </div>

        {/* Live Simulator Map Panel */}
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>GPS Delivery Route</h2>
          <div className={styles.mapCard}>
            <div className={styles.mapCanvas}>
              {/* Simulated driver / destination nodes */}
              <div style={{ position: 'absolute', top: '35%', left: '20%', fontSize: '24px' }}>🏢</div> {/* Restaurant */}
              <div style={{ position: 'absolute', top: '33%', left: '22%', background: 'var(--primary)', color: 'white', fontSize: '9px', padding: '2px 6px', borderRadius: 4, fontWeight: 700 }}>Kitchen</div>

              <div style={{ position: 'absolute', bottom: '25%', right: '25%', fontSize: '24px' }}>🏡</div> {/* Home */}
              <div style={{ position: 'absolute', bottom: '23%', right: '27%', background: 'var(--blue-500)', color: 'white', fontSize: '9px', padding: '2px 6px', borderRadius: 4, fontWeight: 700 }}>Me</div>

              {currentIdx >= 3 && ( // Out for delivery
                <div style={{ position: 'absolute', bottom: '40%', right: '45%', fontSize: '24px', animation: 'float 2s infinite ease-in-out' }}>🛵</div>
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
        </div>
      </div>
    </div>
  );
};

export default LiveTracking;
