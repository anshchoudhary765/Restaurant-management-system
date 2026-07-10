import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';

export const NotFound: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)', padding: 'var(--space-8)', textAlign: 'center', animation: 'fadeIn var(--duration-slow) var(--ease-out)' }}>
      <div style={{ fontSize: '120px', fontWeight: 900, fontFamily: 'var(--font-mono)', background: 'linear-gradient(135deg, var(--emerald-400), var(--blue-400))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', lineHeight: 1, marginBottom: 'var(--space-4)', letterSpacing: '-0.05em' }}>404</div>
      <h1 style={{ fontSize: 'var(--text-3xl)', fontWeight: 700, marginBottom: 'var(--space-3)' }}>Page not found</h1>
      <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-lg)', marginBottom: 'var(--space-8)', maxWidth: 400 }}>The page you're looking for doesn't exist or has been moved.</p>
      <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
        <button onClick={() => navigate(-1)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 24px', borderRadius: 'var(--radius-lg)', background: 'var(--glass-bg)', border: '1px solid var(--border-primary)', color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', fontWeight: 600, cursor: 'pointer' }}><ArrowLeft size={16} /> Go Back</button>
        <button onClick={() => navigate('/')} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 24px', borderRadius: 'var(--radius-lg)', background: 'var(--primary)', color: 'white', fontSize: 'var(--text-sm)', fontWeight: 600, cursor: 'pointer', boxShadow: '0 0 20px var(--primary-glow)', border: 'none' }}><Home size={16} /> Dashboard</button>
      </div>
    </div>
  );
};

export const ServerError: React.FC = () => {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)', padding: 'var(--space-8)', textAlign: 'center', animation: 'fadeIn var(--duration-slow) var(--ease-out)' }}>
      <div style={{ fontSize: '120px', fontWeight: 900, fontFamily: 'var(--font-mono)', background: 'linear-gradient(135deg, var(--red-400), var(--orange-400))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', lineHeight: 1, marginBottom: 'var(--space-4)', letterSpacing: '-0.05em' }}>500</div>
      <h1 style={{ fontSize: 'var(--text-3xl)', fontWeight: 700, marginBottom: 'var(--space-3)' }}>Server Error</h1>
      <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-lg)', marginBottom: 'var(--space-8)', maxWidth: 400 }}>Something went wrong on our end. Please try again.</p>
      <button onClick={() => window.location.reload()} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 24px', borderRadius: 'var(--radius-lg)', background: 'var(--primary)', color: 'white', fontSize: 'var(--text-sm)', fontWeight: 600, cursor: 'pointer', boxShadow: '0 0 20px var(--primary-glow)', border: 'none' }}>Retry</button>
    </div>
  );
};
