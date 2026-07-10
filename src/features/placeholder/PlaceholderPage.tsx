import React from 'react';
import { ChevronRight } from 'lucide-react';
import { useLocation } from 'react-router-dom';

// Generic placeholder for Phase 2+ pages
const PlaceholderPage: React.FC = () => {
  const location = useLocation();
  const pageName = location.pathname.slice(1).split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') || 'Page';

  return (
    <div style={{ padding: 'var(--space-8)', animation: 'fadeIn var(--duration-slow) var(--ease-out)' }}>
      <h1 style={{ fontSize: 'var(--text-3xl)', fontWeight: 700, letterSpacing: '-0.03em', marginBottom: 'var(--space-2)' }}>{pageName}</h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-8)' }}>This module is coming in a future phase</p>
      <div style={{
        background: 'var(--bg-card)', border: '1px solid var(--border-primary)',
        borderRadius: 'var(--radius-xl)', padding: 'var(--space-10)',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        gap: 'var(--space-4)', textAlign: 'center', minHeight: 300,
      }}>
        <div style={{ fontSize: 56, opacity: 0.3 }}>🚧</div>
        <h2 style={{ fontSize: 'var(--text-2xl)', fontWeight: 600, color: 'var(--text-secondary)' }}>Under Development</h2>
        <p style={{ color: 'var(--text-muted)', maxWidth: 400, lineHeight: 1.6, fontSize: 'var(--text-sm)' }}>
          This module is part of the future development phases. The foundation is ready — check back soon for a fully interactive experience.
        </p>
        <div style={{
          display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-4)',
          flexWrap: 'wrap', justifyContent: 'center',
        }}>
          {['Analytics', 'Charts', 'Real-time Data', 'Export'].map(feature => (
            <span key={feature} style={{
              padding: '6px 14px', borderRadius: 9999,
              background: 'var(--glass-bg)', border: '1px solid var(--border-primary)',
              color: 'var(--text-muted)', fontSize: 'var(--text-xs)', fontWeight: 500,
            }}>
              {feature}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PlaceholderPage;
