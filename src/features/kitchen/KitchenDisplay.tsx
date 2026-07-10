import React, { useState, useEffect } from 'react';
import { ChefHat, Clock, AlertTriangle, Play, Pause, Check, Timer, Flame, Users, BarChart3 } from 'lucide-react';
import { orders } from '../../data/mockOrders';
import styles from './KitchenDisplay.module.css';

interface KitchenTicket {
  id: string;
  orderNumber: string;
  items: { name: string; quantity: number; modifiers?: string[] }[];
  type: string;
  table?: number;
  chef?: string;
  priority: string;
  notes?: string;
  elapsedTime: number;
  status: 'incoming' | 'preparing' | 'ready' | 'completed';
}

import { useApp } from '../../context/AppContext';

const KitchenDisplay: React.FC = () => {
  const { orders, updateOrderStatus } = useApp();
  const [tickets, setTickets] = useState<KitchenTicket[]>([]);

  useEffect(() => {
    const kitchenTickets: KitchenTicket[] = orders
      .filter(o => ['pending', 'accepted', 'preparing', 'ready', 'completed'].includes(o.status))
      .map(o => ({
        id: o.id,
        orderNumber: o.orderNumber,
        items: o.items.map(i => ({ name: i.name, quantity: i.quantity, modifiers: i.modifiers })),
        type: o.orderType,
        table: o.table,
        chef: o.chef,
        priority: o.priority,
        notes: o.notes,
        elapsedTime: Math.floor(Math.random() * 25) + 1,
        status: o.status === 'pending' ? 'incoming' :
                o.status === 'accepted' ? 'incoming' :
                o.status === 'preparing' ? 'preparing' :
                o.status === 'ready' ? 'ready' : 'completed',
      }));
    setTickets(kitchenTickets);
  }, [orders]);

  // Increment timers
  useEffect(() => {
    const interval = setInterval(() => {
      setTickets(prev => prev.map(t =>
        t.status !== 'completed' ? { ...t, elapsedTime: t.elapsedTime + 1 } : t
      ));
    }, 60000); // every minute
    return () => clearInterval(interval);
  }, []);

  const columns = [
    { key: 'incoming' as const, label: 'Incoming', color: 'var(--orange-500)', count: tickets.filter(t => t.status === 'incoming').length },
    { key: 'preparing' as const, label: 'Preparing', color: 'var(--purple-500)', count: tickets.filter(t => t.status === 'preparing').length },
    { key: 'ready' as const, label: 'Ready', color: 'var(--emerald-500)', count: tickets.filter(t => t.status === 'ready').length },
    { key: 'completed' as const, label: 'Completed', color: 'var(--text-muted)', count: tickets.filter(t => t.status === 'completed').length },
  ];

  const avgPrepTime = 18;
  const longestDelay = 32;
  const queueLength = tickets.filter(t => t.status !== 'completed').length;
  const currentLoad = Math.round((queueLength / 12) * 100);

  const getTimerColor = (elapsed: number) => {
    if (elapsed > 25) return 'var(--red-500)';
    if (elapsed > 15) return 'var(--orange-500)';
    return 'var(--emerald-500)';
  };

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <h1 className={styles.title}>
            <ChefHat size={28} /> Kitchen Display
          </h1>
          <p className={styles.subtitle}>Real-time kitchen order management</p>
        </div>

        {/* Kitchen Analytics Bar */}
        <div className={styles.analyticsBar}>
          <div className={styles.analyticItem}>
            <Timer size={14} />
            <span className={styles.analyticLabel}>Avg Prep</span>
            <span className={styles.analyticValue}>{avgPrepTime}m</span>
          </div>
          <div className={styles.analyticItem}>
            <AlertTriangle size={14} />
            <span className={styles.analyticLabel}>Longest</span>
            <span className={styles.analyticValue} style={{ color: 'var(--red-400)' }}>{longestDelay}m</span>
          </div>
          <div className={styles.analyticItem}>
            <BarChart3 size={14} />
            <span className={styles.analyticLabel}>Queue</span>
            <span className={styles.analyticValue}>{queueLength}</span>
          </div>
          <div className={styles.analyticItem}>
            <Flame size={14} />
            <span className={styles.analyticLabel}>Load</span>
            <span className={styles.analyticValue} style={{ color: currentLoad > 75 ? 'var(--red-400)' : 'var(--emerald-400)' }}>{currentLoad}%</span>
          </div>
        </div>
      </div>

      {/* Kanban Columns */}
      <div className={styles.kanban}>
        {columns.map(col => (
          <div key={col.key} className={styles.column}>
            <div className={styles.columnHeader}>
              <div className={styles.columnDot} style={{ background: col.color }} />
              <span className={styles.columnTitle}>{col.label}</span>
              <span className={styles.columnCount}>{col.count}</span>
            </div>

            <div className={styles.columnBody}>
              {tickets.filter(t => t.status === col.key).map((ticket) => (
                <div
                  key={ticket.id}
                  className={`${styles.ticket} ${ticket.priority === 'urgent' ? styles.ticketUrgent : ''} ${ticket.priority === 'high' ? styles.ticketHigh : ''}`}
                >
                  {/* Ticket Header */}
                  <div className={styles.ticketHeader}>
                    <span className={styles.ticketOrder}>{ticket.orderNumber}</span>
                    <div className={styles.ticketTimer} style={{ color: getTimerColor(ticket.elapsedTime) }}>
                      <Clock size={12} />
                      {ticket.elapsedTime}m
                    </div>
                  </div>

                  {/* Type & Table */}
                  <div className={styles.ticketMeta}>
                    <span className={styles.ticketType}>{ticket.type}</span>
                    {ticket.table && <span>Table {ticket.table}</span>}
                    {ticket.chef && <span>{ticket.chef}</span>}
                  </div>

                  {/* Items */}
                  <div className={styles.ticketItems}>
                    {ticket.items.map((item, i) => (
                      <div key={i} className={styles.ticketItem}>
                        <span className={styles.ticketQty}>{item.quantity}×</span>
                        <span>{item.name}</span>
                        {item.modifiers?.map((mod, mi) => (
                          <span key={mi} className={styles.modifier}>{mod}</span>
                        ))}
                      </div>
                    ))}
                  </div>

                  {/* Notes */}
                  {ticket.notes && (
                    <div className={styles.ticketNotes}>
                      <AlertTriangle size={12} />
                      {ticket.notes}
                    </div>
                  )}

                  {/* Priority */}
                  {ticket.priority !== 'normal' && (
                    <div className={`${styles.ticketPriority} ${styles[ticket.priority]}`}>
                      {ticket.priority === 'urgent' && <Flame size={12} />}
                      {ticket.priority}
                    </div>
                  )}

                  {/* Actions */}
                  <div className={styles.ticketActions}>
                    {col.key === 'incoming' && (
                      <button className={styles.startBtn} onClick={() => updateOrderStatus(ticket.id, 'preparing')}><Play size={14} /> Start</button>
                    )}
                    {col.key === 'preparing' && (
                      <>
                        <button className={styles.pauseBtn}><Pause size={14} /></button>
                        <button className={styles.readyBtn} onClick={() => updateOrderStatus(ticket.id, 'ready')}><Check size={14} /> Ready</button>
                      </>
                    )}
                    {col.key === 'ready' && (
                      <button className={styles.completeBtn} onClick={() => updateOrderStatus(ticket.id, 'completed')}><Check size={14} /> Complete</button>
                    )}
                  </div>
                </div>
              ))}

              {tickets.filter(t => t.status === col.key).length === 0 && (
                <div className={styles.emptyColumn}>No orders</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default KitchenDisplay;
