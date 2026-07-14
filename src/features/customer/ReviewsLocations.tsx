import React, { useState } from 'react';
import { Star, MapPin, Clock, Phone, Send, Check } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import styles from './ReviewsLocations.module.css';

const branches = [
  { id: 1, name: 'Main Branch Outlet', address: '12, Green Park Avenue, New Delhi', phone: '+91 98765 99999', hours: '10AM - 11PM', crowd: 'Moderate crowd' },
  { id: 2, name: 'Cyber Hub Branch', address: 'Building 10A, Cyber City, Gurgaon', phone: '+91 98765 88888', hours: '11AM - Midnight', crowd: 'Busy crowd' },
  { id: 3, name: 'Indiranagar Branch', address: '100 Feet Road, Indiranagar, Bangalore', phone: '+91 98765 77777', hours: '10AM - 11PM', crowd: 'Low crowd' },
];

const ReviewsLocations: React.FC = () => {
  const { reviews, addReview } = useApp();
  const location = useLocation();

  // Review states
  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewSent, setReviewSent] = useState(false);

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !comment) return;

    addReview({
      customerName: name,
      rating,
      comment,
      source: 'Website',
    });

    setReviewSent(true);
    setName('');
    setComment('');
    setRating(5);
    setTimeout(() => setReviewSent(false), 3000);
  };

  const verifiedReviews = reviews.filter(r => r.source === 'Website' || r.source === 'Google');
  const avgRating = Number((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1));

  // Routing checks to show either one
  const isLocationsPath = location.pathname === '/locations';
  const isReviewsPath = location.pathname === '/reviews';
  const showLocations = isLocationsPath || (!isLocationsPath && !isReviewsPath);
  const showReviews = isReviewsPath || (!isLocationsPath && !isReviewsPath);

  const gridStyle = (!showLocations || !showReviews)
    ? { gridTemplateColumns: '1fr', maxWidth: '750px', margin: '0 auto' }
    : undefined;

  return (
    <div className={styles.page}>
      <div className={styles.grid} style={gridStyle}>
        {/* Left Column — Locations Map */}
        {showLocations && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div className={styles.panel}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: 36, height: 36, borderRadius: '8px', background: 'rgba(16,185,129,0.1)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <MapPin size={20} />
                </div>
                <h2 className={styles.panelTitle}>Locations & Outlets</h2>
              </div>

              {/* Simulated interactive map */}
              <div className={styles.mapWrapper}>
                <div style={{
                  width: '100%', height: '100%',
                  background: '#0d1117', display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                  backgroundImage: 'radial-gradient(var(--border-primary) 1px, transparent 0)',
                  backgroundSize: '16px 16px',
                }}>
                  <div style={{ position: 'absolute', top: '30%', left: '40%', fontSize: '20px' }}>📍</div>
                  <div style={{ position: 'absolute', top: '25%', left: '42%', background: 'var(--primary)', color: 'white', fontSize: '9px', padding: '1px 4px', borderRadius: 2, fontWeight: 700 }}>Main Out</div>

                  <div style={{ position: 'absolute', bottom: '25%', right: '35%', fontSize: '20px' }}>📍</div>
                  <div style={{ position: 'absolute', bottom: '20%', right: '37%', background: 'var(--primary)', color: 'white', fontSize: '9px', padding: '1px 4px', borderRadius: 2, fontWeight: 700 }}>Gurgaon</div>
                </div>
              </div>

              {/* Branches List */}
              <div className={styles.branchList}>
                {branches.map(branch => (
                  <div key={branch.id} className={styles.branchItem}>
                    <div>
                      <div className={styles.branchName}>{branch.name}</div>
                      <div className={styles.branchDetails}>
                        <span>{branch.address}</span> • <span style={{ color: 'var(--primary)' }}>{branch.crowd}</span>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', fontSize: '11px', color: 'var(--text-muted)' }}>
                      <div><Clock size={10} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 2 }} /> {branch.hours}</div>
                      <div><Phone size={10} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 2 }} /> {branch.phone}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Right Column — Reviews Feed */}
        {showReviews && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Reviews Rating Header */}
            <div className={styles.panel}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: 36, height: 36, borderRadius: '8px', background: 'rgba(234,179,8,0.1)', color: 'var(--yellow-400)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Star size={20} />
                </div>
                <h2 className={styles.panelTitle}>Verified Customer Reviews</h2>
              </div>

              <div className={styles.ratingOverview}>
                <div className={styles.ratingBig}>{avgRating}</div>
                <div>
                  <div className={styles.stars}>
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star key={i} size={16} fill={i < Math.floor(avgRating) ? 'var(--yellow-400)' : 'transparent'} style={{ marginRight: 2 }} />
                    ))}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: 4 }}>
                    Based on {reviews.length} total verified ratings across Google, Swiggy, Zomato and Web.
                  </div>
                </div>
              </div>

              {/* Review Input Box */}
              {reviewSent ? (
                <div style={{ padding: '16px', background: 'var(--primary-subtle)', border: '1px solid var(--primary)', borderRadius: '12px', textAlign: 'center', animation: 'scaleIn var(--duration-normal) var(--ease-out)' }}>
                  <Check size={24} color="var(--primary)" style={{ margin: '0 auto 4px' }} />
                  <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>Review Saved!</div>
                  <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>Your review is synchronized to our owner review dashboard center.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmitReview} className={styles.form}>
                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px' }}>
                    <input className={styles.input} placeholder="Your Name" value={name} onChange={e => setName(e.target.value)} required />
                    <select className={styles.input} value={rating} onChange={e => setRating(Number(e.target.value))}>
                      {[5, 4, 3, 2, 1].map(r => (
                        <option key={r} value={r}>{r} Stars</option>
                      ))}
                    </select>
                  </div>
                  <textarea className={styles.textarea} rows={2} placeholder="Write your experience..." value={comment} onChange={e => setComment(e.target.value)} required />
                  <button type="submit" className={styles.submitBtn}>
                    <Send size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 4 }} /> Share My Review
                  </button>
                </form>
              )}

              {/* Reviews Feed */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '12px' }}>
                {verifiedReviews.map(r => (
                  <div key={r.id} className={styles.reviewItem}>
                    <div className={styles.reviewHeader}>
                      <span className={styles.reviewUser}>{r.customerName}</span>
                      <span className={styles.reviewTime}>{r.time}</span>
                    </div>
                    <div className={styles.stars}>
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star key={i} size={12} fill={i < r.rating ? 'var(--yellow-400)' : 'transparent'} style={{ marginRight: 1 }} />
                      ))}
                    </div>
                    <p className={styles.reviewComment}>{r.comment}</p>
                    
                    {/* Manager Reply */}
                    {r.reply && (
                      <div className={styles.replyBox}>
                        <div className={styles.replyTitle}>Manager Response</div>
                        <p>{r.reply}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReviewsLocations;
