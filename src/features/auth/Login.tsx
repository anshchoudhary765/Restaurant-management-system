import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight, User, Phone, Flame } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import styles from './Login.module.css';

const Login: React.FC = () => {
  const { login, signup } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';

  // Toggle mode: 'signin' | 'signup'
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');

  // Input states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<'admin' | 'customer' | 'manager' | 'kitchen_staff' | 'cashier' | 'waiter'>('customer');
  const [showPassword, setShowPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage('');

    try {
      if (mode === 'signin') {
          const success = await login(email, password);
          if (success) {
            const savedUser = localStorage.getItem('restaurantOS_currentUser');
            const user = savedUser ? JSON.parse(savedUser) : null;
            if (user?.role === 'admin' || user?.role === 'manager') {
              navigate('/admin');
            } else if (user?.role === 'kitchen_staff') {
              navigate('/admin/kitchen');
            } else if (user?.role === 'cashier' || user?.role === 'waiter') {
              navigate('/admin/pos');
            } else {
              navigate(redirect);
            }
          } else {
            setErrorMessage('Invalid username/email or password.');
          }
      } else {
        // Sign up
        if (!name || !email || !phone || !password) {
          setErrorMessage('Please fill in all details.');
          setIsLoading(false);
          return;
        }
        signup(name, email, phone, password, role);
        navigate(redirect);
      }
    } catch (err) {
      setErrorMessage('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={`${styles.loginCard} shadow-soft`}>
        {/* Logo and Brand Header */}
        <div className={styles.header}>
          <div className={`${styles.logoFlameWrap} gradient-warm shadow-glow`}>
            <Flame className={styles.logoFlameIcon} />
          </div>
          <h1 className={styles.logoText}>RestaurantOS</h1>
          <p className={styles.tagline}>Fresh ingredients. Real operations. Synced live.</p>
        </div>

        {/* Mode Tabs */}
        <div className={styles.tabs}>
          <button
            type="button"
            className={`${styles.tabBtn} ${mode === 'signin' ? styles.tabBtnActive : ''}`}
            onClick={() => {
              setMode('signin');
              setErrorMessage('');
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`${styles.tabBtn} ${mode === 'signup' ? styles.tabBtnActive : ''}`}
            onClick={() => {
              setMode('signup');
              setErrorMessage('');
            }}
          >
            Create Account
          </button>
        </div>

        {/* Errors view */}
        {errorMessage && (
          <div className={styles.errorAlert}>
            <span>⚠️</span> {errorMessage}
          </div>
        )}

        {/* Input Form */}
        <form onSubmit={handleSubmit} className={styles.form}>
          {mode === 'signup' && (
            <>
              <div className={styles.inputGroup}>
                <label>Full Name</label>
                <div className={styles.inputWrap}>
                  <User size={16} />
                  <input
                    type="text"
                    placeholder="Enter your name"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className={styles.inputGroup}>
                <label>Phone Number</label>
                <div className={styles.inputWrap}>
                  <Phone size={16} />
                  <input
                    type="tel"
                    placeholder="Enter phone number"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className={styles.inputGroup}>
                <label>Account Role</label>
                <div className={styles.inputWrap}>
                  <User size={16} />
                  <select
                    value={role}
                    onChange={e => setRole(e.target.value as any)}
                    required
                    style={{
                      width: '100%',
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-primary)',
                      outline: 'none',
                      fontSize: 'var(--text-sm)',
                      cursor: 'pointer',
                      padding: '0 8px'
                    }}
                  >
                    <option value="customer" style={{ background: 'var(--bg-card)' }}>Customer</option>
                    <option value="admin" style={{ background: 'var(--bg-card)' }}>Admin Manager</option>
                    <option value="manager" style={{ background: 'var(--bg-card)' }}>Outlet Manager</option>
                    <option value="kitchen_staff" style={{ background: 'var(--bg-card)' }}>Kitchen Staff</option>
                    <option value="cashier" style={{ background: 'var(--bg-card)' }}>Cashier</option>
                    <option value="waiter" style={{ background: 'var(--bg-card)' }}>Waiter</option>
                  </select>
                </div>
              </div>
            </>
          )}

          <div className={styles.inputGroup}>
            <label>{mode === 'signin' ? 'Username / Email' : 'Email Address'}</label>
            <div className={styles.inputWrap}>
              <Mail size={16} />
              <input
                type="text"
                placeholder={mode === 'signin' ? 'e.g. admin or customer' : 'e.g. name@domain.com'}
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className={styles.inputGroup}>
            <label>Password</label>
            <div className={styles.inputWrap}>
              <Lock size={16} />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className={styles.eyeBtn}
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>

          {/* Complete CTA */}
          <button type="submit" className={`${styles.submitBtn} gradient-warm shadow-glow`} disabled={isLoading}>
            {isLoading ? (
              <span className={styles.spinner} />
            ) : (
              <>
                {mode === 'signin' ? 'Sign In' : 'Sign Up'} <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        {/* Demo Credentials Helper Box */}
        <div className={styles.demoCredentialsBox}>
          <div className={styles.demoTitle}>💡 Click to Auto-Fill Employee Logins</div>
          <div className={styles.demoButtonsGrid}>
            {[
              { label: '👑 Admin', email: 'admin', pass: '123' },
              { label: '🏢 Manager', email: 'manager', pass: '123' },
              { label: '👨‍🍳 Kitchen Staff', email: 'kitchen', pass: '123' },
              { label: '💸 Cashier', email: 'cashier', pass: '123' },
              { label: '🤵 Waiter', email: 'waiter', pass: '123' },
              { label: '🛍️ Customer', email: 'customer', pass: '123' }
            ].map(cred => (
              <button
                key={cred.label}
                type="button"
                className={styles.demoFillBtn}
                onClick={() => {
                  setEmail(cred.email);
                  setPassword(cred.pass);
                }}
              >
                {cred.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
