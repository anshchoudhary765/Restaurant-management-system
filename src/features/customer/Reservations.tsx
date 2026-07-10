import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, Clock, Users, Gift, HelpCircle, MapPin, Check } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import styles from './Reservations.module.css';

const timeSlots = [
  '12:00', '12:30', '13:00', '13:30', '14:00',
  '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00'
];

const Reservations: React.FC = () => {
  const { addReservation, tables, userProfile } = useApp();
  const navigate = useNavigate();

  // Form States
  const [name, setName] = useState(userProfile.name);
  const [phone, setPhone] = useState(userProfile.phone);
  const [guests, setGuests] = useState(2);
  const [date, setDate] = useState('2026-07-09');
  const [selectedTime, setSelectedTime] = useState('19:00');
  const [selectedTable, setSelectedTable] = useState<number | undefined>(undefined);
  const [occasion, setOccasion] = useState('none');
  const [notes, setNotes] = useState('');
  const [windowSeat, setWindowSeat] = useState(false);
  const [outdoor, setOutdoor] = useState(false);

  // Success Confirmation Mode
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !selectedTime) return;

    addReservation({
      customer: { name, phone },
      date,
      time: selectedTime,
      guests,
      table: selectedTable,
      notes,
      source: 'online',
      windowPreference: windowSeat,
      outdoorSeating: outdoor,
    });

    setSuccess(true);
    setTimeout(() => {
      navigate('/user/dashboard');
    }, 2500);
  };

  return (
    <div className={styles.page}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Table Reservations</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px', fontSize: 'var(--text-base)' }}>Book your table and customize your dining layout instantly</p>
        </div>
      </div>

      {success ? (
        <div style={{
          background: 'var(--bg-card)', border: '1px solid var(--primary)',
          borderRadius: 'var(--radius-xl)', padding: 'var(--space-12)',
          textAlign: 'center', maxWidth: '580px', margin: '0 auto',
          boxShadow: 'var(--shadow-xl)', animation: 'scaleIn var(--duration-normal) var(--ease-out)',
        }}>
          <div style={{
            width: '64px', height: '64px', borderRadius: '50%',
            background: 'var(--primary-glow)', color: 'var(--primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '32px', margin: '0 auto var(--space-6)',
          }}>
            <Check size={36} />
          </div>
          <h2 style={{ fontSize: 'var(--text-2xl)', fontWeight: 800, marginBottom: 'var(--space-3)' }}>Table Reserved Successfully</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-md)', lineHeight: 1.5, marginBottom: 'var(--space-6)' }}>
            Your table reservation has been saved and synchronized with our restaurant team dashboard. Redirecting to your dashboard...
          </p>
          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
            Date: {date} • Time: {selectedTime} • Guests: {guests} {selectedTable ? `• Table: ${selectedTable}` : ''}
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className={styles.grid}>
          {/* Reservation details form */}
          <div className={styles.panel}>
            <h2 className={styles.panelTitle}>Reservation Details</h2>
            <div className={styles.form}>
              <div className={styles.row}>
                <div className={styles.group}>
                  <label>Full Name</label>
                  <input className={styles.input} type="text" value={name} onChange={e => setName(e.target.value)} required />
                </div>
                <div className={styles.group}>
                  <label>Phone Number</label>
                  <input className={styles.input} type="tel" value={phone} onChange={e => setPhone(e.target.value)} required />
                </div>
              </div>

              <div className={styles.row}>
                <div className={styles.group}>
                  <label>Guests Count</label>
                  <select className={styles.select} value={guests} onChange={e => setGuests(Number(e.target.value))}>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12].map(g => (
                      <option key={g} value={g}>{g} People</option>
                    ))}
                  </select>
                </div>
                <div className={styles.group}>
                  <label>Date</label>
                  <input className={styles.input} type="date" value={date} onChange={e => setDate(e.target.value)} required />
                </div>
              </div>

              {/* Time slots */}
              <div className={styles.group}>
                <label>Available Time Slots</label>
                <div className={styles.timeGrid}>
                  {timeSlots.map(time => (
                    <button
                      key={time}
                      type="button"
                      className={`${styles.timeBtn} ${selectedTime === time ? styles.timeActive : ''}`}
                      onClick={() => setSelectedTime(time)}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              </div>

              {/* Extra Occasion / Special Preferences */}
              <div className={styles.row}>
                <div className={styles.group}>
                  <label>Celebrate Special Occasion</label>
                  <select className={styles.select} value={occasion} onChange={e => setOccasion(e.target.value)}>
                    <option value="none">No Special Occasion</option>
                    <option value="birthday">🎂 Birthday Party</option>
                    <option value="anniversary">❤️ Anniversary</option>
                    <option value="corporate">💼 Business/Corporate</option>
                  </select>
                </div>
                <div className={styles.group} style={{ justifyContent: 'center' }}>
                  <label className={styles.checkboxLabel} style={{ cursor: 'pointer' }}>
                    <input type="checkbox" checked={windowSeat} onChange={e => setWindowSeat(e.target.checked)} />
                    Window Seat Preference
                  </label>
                  <label className={styles.checkboxLabel} style={{ cursor: 'pointer', marginTop: 8 }}>
                    <input type="checkbox" checked={outdoor} onChange={e => setOutdoor(e.target.checked)} />
                    Outdoor Deck Preference
                  </label>
                </div>
              </div>

              {/* Notes */}
              <div className={styles.group}>
                <label>Special Notes & Accommodations</label>
                <input
                  className={styles.input}
                  placeholder="e.g. wheelchair access, food allergies..."
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                />
              </div>

              {userProfile.membership === 'platinum' && (
                <div className={styles.vipCard}>
                  💎 <strong>Platinum Club Status</strong> — You receive priority table allocation. Our team will contact you for prime seating selection.
                </div>
              )}

              <button type="submit" className={styles.submitBtn}>
                Confirm Reservation Booking
              </button>
            </div>
          </div>

          {/* Interactive room preview right panel */}
          <div className={styles.panel}>
            <h2 className={styles.panelTitle}>Visual Floor Map (Select Table Option)</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-xs)', marginBottom: 'var(--space-4)', lineHeight: 1.4 }}>
              Tap on any available table to pre-allocate your seating preference. Seats are color-coded based on seating counts.
            </p>

            <div className={styles.floorMap}>
              {tables.slice(0, 16).map(table => {
                const isOccupied = table.status === 'occupied' || table.status === 'billing';
                return (
                  <div
                    key={table.id}
                    className={`${styles.tableOption} ${isOccupied ? styles.tableOccupied : ''} ${selectedTable === table.id ? styles.tableActive : ''}`}
                    onClick={() => !isOccupied && setSelectedTable(table.id)}
                  >
                    <span className={styles.tableName}>T-{table.id}</span>
                    <span className={styles.tableSeats}>{table.seats} seats</span>
                  </div>
                );
              })}
            </div>

            <div style={{ marginTop: 'var(--space-5)', display: 'flex', gap: 'var(--space-4)', fontSize: '11px', color: 'var(--text-secondary)', justifyContent: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <div style={{ width: 10, height: 10, background: 'var(--bg-card)', border: '2px solid var(--border-primary)', borderRadius: 2 }} /> Available
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <div style={{ width: 10, height: 10, background: 'var(--primary-subtle)', border: '2px solid var(--primary)', borderRadius: 2 }} /> Selected
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <div style={{ width: 10, height: 10, background: 'rgba(239,68,68,0.1)', border: '2px solid var(--red-500)', borderRadius: 2 }} /> Occupied
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  );
};

export default Reservations;
