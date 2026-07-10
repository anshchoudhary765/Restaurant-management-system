import React, { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import styles from './KPICard.module.css';

interface KPICardProps {
  title: string;
  value: number | string;
  prefix?: string;
  suffix?: string;
  change?: number;
  changeLabel?: string;
  icon: React.ReactNode;
  color?: 'emerald' | 'blue' | 'purple' | 'orange' | 'red' | 'yellow' | 'cyan';
  format?: 'number' | 'currency' | 'percentage';
  delay?: number;
}

const KPICard: React.FC<KPICardProps> = ({
  title, value, prefix = '', suffix = '', change,
  changeLabel = 'vs last week', icon, color = 'emerald',
  format = 'number', delay = 0
}) => {
  const [displayValue, setDisplayValue] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  const numericValue = typeof value === 'number' ? value : parseFloat(value) || 0;

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  useEffect(() => {
    if (!isVisible) return;
    const duration = 1200;
    const steps = 40;
    const increment = numericValue / steps;
    let current = 0;
    let step = 0;

    const interval = setInterval(() => {
      step++;
      current = Math.min(current + increment, numericValue);
      setDisplayValue(Math.round(current));
      if (step >= steps) {
        setDisplayValue(numericValue);
        clearInterval(interval);
      }
    }, duration / steps);

    return () => clearInterval(interval);
  }, [numericValue, isVisible]);

  const formatValue = (val: number) => {
    if (format === 'currency') {
      if (val >= 100000) return `${(val / 1000).toFixed(0)}K`;
      return val.toLocaleString('en-IN');
    }
    if (format === 'percentage') return val.toString();
    return val.toLocaleString('en-IN');
  };

  return (
    <div
      className={`${styles.card} ${isVisible ? styles.visible : ''}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className={styles.header}>
        <span className={styles.title}>{title}</span>
        <div className={`${styles.iconWrap} ${styles[color]}`}>
          {icon}
        </div>
      </div>

      <div className={styles.valueRow}>
        <span className={styles.value}>
          {prefix}{formatValue(displayValue)}{suffix}
        </span>
      </div>

      {change !== undefined && (
        <div className={styles.changeRow}>
          <span className={`${styles.change} ${change >= 0 ? styles.positive : styles.negative}`}>
            {change >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
            {Math.abs(change)}%
          </span>
          <span className={styles.changeLabel}>{changeLabel}</span>
        </div>
      )}
    </div>
  );
};

export default KPICard;
