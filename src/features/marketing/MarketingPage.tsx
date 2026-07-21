import React, { useState } from 'react';
import { 
  Megaphone, Tag, Gift, Award, Star, MessageSquare, 
  Smile, Frown, Meh, Plus, Play, Pause, Trash2 
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import styles from './MarketingPage.module.css';

interface Campaign {
  id: string;
  name: string;
  type: 'discount' | 'loyalty' | 'coupon';
  status: 'active' | 'paused';
  value: string;
  expiry: string;
  audience: string;
}

const MarketingPage: React.FC = () => {
  const { reviews, giftCards } = useApp();
  
  // 1. Calculate sentiment aggregates from Supabase reviews
  const positiveReviews = reviews.filter(r => r.sentiment === 'positive').length;
  const negativeReviews = reviews.filter(r => r.sentiment === 'negative').length;
  const neutralReviews = reviews.filter(r => r.sentiment === 'neutral').length;
  const totalReviews = reviews.length;

  const positivePercent = totalReviews > 0 ? Math.round((positiveReviews / totalReviews) * 100) : 0;
  const negativePercent = totalReviews > 0 ? Math.round((negativeReviews / totalReviews) * 100) : 0;
  const neutralPercent = totalReviews > 0 ? Math.round((neutralReviews / totalReviews) * 100) : 0;

  // 2. Active Campaigns Mock Management State
  const [campaigns, setCampaigns] = useState<Campaign[]>([
    { id: 'C001', name: 'Monsoon Feast Coupon', type: 'coupon', status: 'active', value: '15% Off (Code: FEAST15)', expiry: '2026-08-31', audience: 'All Diners' },
    { id: 'C002', name: 'Weekend Platinum Loyalty Boost', type: 'loyalty', status: 'active', value: '2x Loyalty Points multiplier', expiry: '2026-07-28', audience: 'Platinum Members' },
    { id: 'C003', name: 'Corporate Lunch Flat Discount', type: 'discount', status: 'paused', value: '₹100 Off orders above ₹600', expiry: '2026-09-15', audience: 'Corporate Users' }
  ]);

  // Form State
  const [name, setName] = useState('');
  const [type, setType] = useState<'discount' | 'loyalty' | 'coupon'>('discount');
  const [value, setValue] = useState('');
  const [expiry, setExpiry] = useState('');
  const [audience, setAudience] = useState('All Diners');
  const [showAddForm, setShowAddForm] = useState(false);

  const handleAddCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !value || !expiry) {
      alert('Please fill out all fields.');
      return;
    }

    const newCampaign: Campaign = {
      id: `C00${campaigns.length + 1}`,
      name,
      type,
      status: 'active',
      value,
      expiry,
      audience
    };

    setCampaigns(prev => [newCampaign, ...prev]);
    setName('');
    setValue('');
    setExpiry('');
    setShowAddForm(false);
  };

  const toggleCampaignStatus = (id: string) => {
    setCampaigns(prev => prev.map(c => 
      c.id === id ? { ...c, status: c.status === 'active' ? 'paused' : 'active' } : c
    ));
  };

  const deleteCampaign = (id: string) => {
    setCampaigns(prev => prev.filter(c => c.id !== id));
  };

  const getCampaignIcon = (campaignType: string) => {
    switch (campaignType) {
      case 'discount': return <Tag size={16} />;
      case 'loyalty': return <Award size={16} />;
      case 'coupon': return <Gift size={16} />;
      default: return <Tag size={16} />;
    }
  };

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Marketing & Promotions</h1>
          <p className={styles.subtitle}>Configure loyalty reward structures, launch custom campaign discounts, and track reviews</p>
        </div>
      </div>

      {/* Review Sentiment Tracker Panel */}
      <div className={styles.sentimentCard}>
        <h3 className={styles.sectionTitle}><MessageSquare size={16} /> Review Sentiment Analysis</h3>
        <div className={styles.sentimentGrid}>
          <div className={styles.sentimentKpi}>
            <div className={`${styles.sentimentIcon} ${styles.green}`}>
              <Smile size={24} />
            </div>
            <div className={styles.sentimentInfo}>
              <span className={styles.sentimentLabel}>Positive Sentiment</span>
              <span className={styles.sentimentValue}>{positivePercent}%</span>
              <span className={styles.sentimentCount}>{positiveReviews} reviews</span>
            </div>
          </div>

          <div className={styles.sentimentKpi}>
            <div className={`${styles.sentimentIcon} ${styles.yellow}`}>
              <Meh size={24} />
            </div>
            <div className={styles.sentimentInfo}>
              <span className={styles.sentimentLabel}>Neutral Sentiment</span>
              <span className={styles.sentimentValue}>{neutralPercent}%</span>
              <span className={styles.sentimentCount}>{neutralReviews} reviews</span>
            </div>
          </div>

          <div className={styles.sentimentKpi}>
            <div className={`${styles.sentimentIcon} ${styles.red}`}>
              <Frown size={24} />
            </div>
            <div className={styles.sentimentInfo}>
              <span className={styles.sentimentLabel}>Negative Sentiment</span>
              <span className={styles.sentimentValue}>{negativePercent}%</span>
              <span className={styles.sentimentCount}>{negativeReviews} reviews</span>
            </div>
          </div>
        </div>
      </div>

      {/* Layout Grid */}
      <div className={styles.layoutGrid}>
        {/* Campaign Management Card */}
        <div className={styles.campaignSection}>
          <div className={styles.campaignHeader}>
            <h3 className={styles.sectionTitle}><Megaphone size={16} /> Promotional Campaigns</h3>
            <button 
              onClick={() => setShowAddForm(!showAddForm)} 
              className={styles.addBtn}
            >
              <Plus size={14} />
              <span>New Campaign</span>
            </button>
          </div>

          {showAddForm && (
            <form onSubmit={handleAddCampaign} className={styles.formCard}>
              <h4 className={styles.formTitle}>Launch New Promotion</h4>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Campaign Name</label>
                  <input 
                    type="text" 
                    className={styles.input}
                    placeholder="e.g. Summer Cooler Fest"
                    value={name}
                    onChange={e => setName(e.target.value)}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Promotion Type</label>
                  <select 
                    className={styles.input}
                    value={type}
                    onChange={e => setType(e.target.value as any)}
                  >
                    <option value="discount">Flat Menu Discount</option>
                    <option value="coupon">Online Coupon Promo</option>
                    <option value="loyalty">Loyalty Multiplier Rule</option>
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Offer Value / Code</label>
                  <input 
                    type="text" 
                    className={styles.input}
                    placeholder="e.g. ₹50 Off (Code: COOL50)"
                    value={value}
                    onChange={e => setValue(e.target.value)}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Expiry Date</label>
                  <input 
                    type="date" 
                    className={styles.input}
                    value={expiry}
                    onChange={e => setExpiry(e.target.value)}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Audience Scope</label>
                  <select 
                    className={styles.input}
                    value={audience}
                    onChange={e => setAudience(e.target.value)}
                  >
                    <option value="All Diners">All Diners</option>
                    <option value="Gold Members">Gold Members Only</option>
                    <option value="New Registrations">New Diners Only</option>
                  </select>
                </div>
              </div>
              <div className={styles.formActions}>
                <button type="button" onClick={() => setShowAddForm(false)} className={styles.cancelBtn}>Cancel</button>
                <button type="submit" className={styles.submitBtn}>Launch Campaign</button>
              </div>
            </form>
          )}

          <div className={styles.campaignList}>
            {campaigns.map(c => (
              <div key={c.id} className={styles.campaignCard}>
                <div className={styles.campLeft}>
                  <div className={`${styles.campIcon} ${styles[c.status]}`}>
                    {getCampaignIcon(c.type)}
                  </div>
                  <div className={styles.campInfo}>
                    <h4 className={styles.campName}>{c.name}</h4>
                    <span className={styles.campValue}>{c.value}</span>
                    <div className={styles.campMeta}>
                      <span>Target: <strong>{c.audience}</strong></span>
                      <span>Expires: <strong>{new Date(c.expiry).toLocaleDateString()}</strong></span>
                    </div>
                  </div>
                </div>

                <div className={styles.campActions}>
                  <button 
                    onClick={() => toggleCampaignStatus(c.id)} 
                    className={`${styles.iconBtn} ${c.status === 'active' ? styles.pause : styles.play}`}
                    title={c.status === 'active' ? 'Pause Campaign' : 'Resume Campaign'}
                  >
                    {c.status === 'active' ? <Pause size={14} /> : <Play size={14} />}
                  </button>
                  <button 
                    onClick={() => deleteCampaign(c.id)} 
                    className={`${styles.iconBtn} ${styles.delete}`}
                    title="Delete Campaign"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
            {campaigns.length === 0 && (
              <p className={styles.emptyList}>No active marketing campaigns found</p>
            )}
          </div>
        </div>

        {/* Customer Feedbacks Board */}
        <div className={styles.feedbackSection}>
          <h3 className={styles.sectionTitle}><Star size={16} /> Marketing Feedback Hub</h3>
          <div className={styles.feedbackList}>
            {reviews.slice(0, 4).map(rv => (
              <div key={rv.id} className={styles.feedbackCard}>
                <div className={styles.feedHeader}>
                  <span className={styles.feedUser}>{rv.customerName}</span>
                  <span className={styles.feedRating}>★ {rv.rating}/5</span>
                </div>
                <p className={styles.feedComment}>"{rv.comment}"</p>
                <div className={styles.feedMeta}>
                  <span>Source: <strong>{rv.source}</strong></span>
                  <span>Date: <strong>{rv.time}</strong></span>
                </div>
              </div>
            ))}
            {reviews.length === 0 && (
              <p className={styles.emptyList}>No reviews synced from the database yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Gift Cards Log Section */}
      <div className={styles.sentimentCard} style={{ marginTop: '24px' }}>
        <h3 className={styles.sectionTitle}><Gift size={16} /> Purchased & Redeemed Gift Cards</h3>
        <div style={{ overflowX: 'auto' }}>
          <table className={styles.table} style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 'var(--text-sm)' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--border-primary)', color: 'var(--text-secondary)' }}>
                <th style={{ padding: '12px 8px' }}>Code</th>
                <th style={{ padding: '12px 8px' }}>Amount</th>
                <th style={{ padding: '12px 8px' }}>Recipient</th>
                <th style={{ padding: '12px 8px' }}>Purchased By</th>
                <th style={{ padding: '12px 8px' }}>Status</th>
                <th style={{ padding: '12px 8px' }}>Redeemed By</th>
                <th style={{ padding: '12px 8px' }}>Redeemed At</th>
              </tr>
            </thead>
            <tbody>
              {giftCards.map(gc => (
                <tr key={gc.id} style={{ borderBottom: '1px solid var(--border-primary)' }}>
                  <td style={{ padding: '12px 8px', fontWeight: 'bold', fontFamily: 'var(--font-mono)' }}>{gc.code}</td>
                  <td style={{ padding: '12px 8px', color: 'var(--primary)', fontWeight: 'bold' }}>₹{gc.amount}</td>
                  <td style={{ padding: '12px 8px' }}>
                    <div style={{ fontWeight: 'bold' }}>{gc.recipientName}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{gc.recipientEmail}</div>
                  </td>
                  <td style={{ padding: '12px 8px' }}>
                    <div>{gc.purchasedByName || 'Guest'}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{gc.purchasedByEmail || '-'}</div>
                  </td>
                  <td style={{ padding: '12px 8px' }}>
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: '9999px',
                      fontSize: '11px',
                      fontWeight: 'bold',
                      background: gc.redeemed ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                      color: gc.redeemed ? 'var(--red-500)' : 'var(--emerald-600)'
                    }}>
                      {gc.redeemed ? 'Redeemed' : 'Active'}
                    </span>
                  </td>
                  <td style={{ padding: '12px 8px', fontWeight: '500' }}>{gc.redeemedByName || '-'}</td>
                  <td style={{ padding: '12px 8px', color: 'var(--text-muted)' }}>
                    {gc.redeemedAt ? new Date(gc.redeemedAt).toLocaleString() : '-'}
                  </td>
                </tr>
              ))}
              {giftCards.length === 0 && (
                <tr>
                  <td colSpan={7} className={styles.emptyList}>No gift card records found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MarketingPage;
