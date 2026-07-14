import React, { useState } from 'react';
import { 
  FileText, Download, Calendar, Filter, Database, 
  ChevronRight, AlertCircle 
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import styles from './ReportsPage.module.css';

const ReportsPage: React.FC = () => {
  const { orders, reservations, reviews } = useApp();
  const [reportType, setReportType] = useState<'sales' | 'reservations' | 'reviews'>('sales');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // 1. Filter Records based on Report Type & Date Selection
  const getFilteredData = () => {
    const start = startDate ? new Date(startDate) : null;
    const end = endDate ? new Date(endDate) : null;

    if (reportType === 'sales') {
      return orders.filter(o => {
        const orderDate = new Date(o.createdAt);
        if (start && orderDate < start) return false;
        if (end && orderDate > end) return false;
        return true;
      });
    } else if (reportType === 'reservations') {
      return reservations.filter(r => {
        const resDate = new Date(r.date);
        if (start && resDate < start) return false;
        if (end && resDate > end) return false;
        return true;
      });
    } else {
      return reviews.filter(rv => {
        const reviewDate = new Date(rv.time);
        if (start && reviewDate < start) return false;
        if (end && reviewDate > end) return false;
        return true;
      });
    }
  };

  const filteredRecords = getFilteredData();

  // 2. Generate and Download CSV File
  const handleExportCSV = () => {
    if (filteredRecords.length === 0) {
      alert('No records available to export.');
      return;
    }

    let csvContent = '';
    let headers: string[] = [];

    if (reportType === 'sales') {
      headers = ['ID', 'Order Number', 'Customer Name', 'Customer Phone', 'Type', 'Status', 'Total', 'Tax', 'Discount', 'Date'];
      csvContent += headers.join(',') + '\n';
      filteredRecords.forEach((o: any) => {
        const row = [
          o.id,
          o.orderNumber,
          `"${o.customer.name.replace(/"/g, '""')}"`,
          o.customer.phone || 'N/A',
          o.orderType,
          o.status,
          o.total,
          o.tax || 0,
          o.discount || 0,
          o.createdAt
        ];
        csvContent += row.join(',') + '\n';
      });
    } else if (reportType === 'reservations') {
      headers = ['ID', 'Customer Name', 'Customer Phone', 'Date', 'Time', 'Guests', 'Table', 'Status', 'VIP', 'Source'];
      csvContent += headers.join(',') + '\n';
      filteredRecords.forEach((r: any) => {
        const row = [
          r.id,
          `"${r.customer.name.replace(/"/g, '""')}"`,
          r.customer.phone || 'N/A',
          r.date,
          r.time,
          r.guests,
          r.table || 'N/A',
          r.status,
          r.isVIP ? 'TRUE' : 'FALSE',
          r.source
        ];
        csvContent += row.join(',') + '\n';
      });
    } else {
      headers = ['ID', 'Customer Name', 'Rating', 'Comment', 'Sentiment', 'Source', 'Date'];
      csvContent += headers.join(',') + '\n';
      filteredRecords.forEach((rv: any) => {
        const row = [
          rv.id,
          `"${rv.customerName.replace(/"/g, '""')}"`,
          rv.rating,
          `"${(rv.comment || '').replace(/"/g, '""')}"`,
          rv.sentiment,
          rv.source,
          rv.time
        ];
        csvContent += row.join(',') + '\n';
      });
    }

    // Trigger File Download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${reportType}_report_${new Date().toISOString().slice(0, 10)}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Reports Generator</h1>
          <p className={styles.subtitle}>Build, customize, and export tabular reports from live databases</p>
        </div>
      </div>

      {/* Form Grid */}
      <div className={styles.filterCard}>
        <h3 className={styles.filterTitle}><Filter size={16} /> Report Parameters</h3>
        <div className={styles.filterGrid}>
          <div className={styles.formGroup}>
            <label className={styles.label}>Report Category</label>
            <select 
              className={styles.input}
              value={reportType}
              onChange={e => setReportType(e.target.value as any)}
            >
              <option value="sales">Sales & Transactions Report</option>
              <option value="reservations">Table Bookings & Reservations Report</option>
              <option value="reviews">Reviews & Feedbacks Report</option>
            </select>
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>Start Date</label>
            <div className={styles.dateInputWrapper}>
              <Calendar size={16} className={styles.dateIcon} />
              <input 
                type="date" 
                className={styles.input} 
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
              />
            </div>
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>End Date</label>
            <div className={styles.dateInputWrapper}>
              <Calendar size={16} className={styles.dateIcon} />
              <input 
                type="date" 
                className={styles.input} 
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className={styles.actionRow}>
          <div className={styles.recordCounter}>
            <Database size={14} />
            <span>Found <strong>{filteredRecords.length}</strong> matching records</span>
          </div>
          <button onClick={handleExportCSV} className={styles.downloadBtn}>
            <Download size={16} />
            <span>Generate CSV Report</span>
          </button>
        </div>
      </div>

      {/* Report Preview */}
      <div className={styles.previewSection}>
        <h3 className={styles.previewTitle}><FileText size={16} /> Live Data Preview</h3>
        
        <div className={styles.tableContainer}>
          {reportType === 'sales' && (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Type</th>
                  <th>Payment Status</th>
                  <th>Total</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((o: any) => (
                  <tr key={o.id}>
                    <td className={styles.mono}>{o.orderNumber}</td>
                    <td>{o.customer.name}</td>
                    <td style={{ textTransform: 'capitalize' }}>{o.orderType}</td>
                    <td>
                      <span className={`${styles.statusBadge} ${o.paymentStatus === 'paid' ? styles.green : styles.orange}`}>
                        {o.paymentStatus || 'unpaid'}
                      </span>
                    </td>
                    <td className={styles.monoBold}>₹{o.total.toLocaleString()}</td>
                    <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {reportType === 'reservations' && (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Guests</th>
                  <th>Table</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((r: any) => (
                  <tr key={r.id}>
                    <td>{r.customer.name}</td>
                    <td>{r.date}</td>
                    <td>{r.time}</td>
                    <td>{r.guests} guests</td>
                    <td>Table {r.table || 'N/A'}</td>
                    <td>
                      <span className={`${styles.statusBadge} ${r.status === 'confirmed' ? styles.green : styles.orange}`}>
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {reportType === 'reviews' && (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Rating</th>
                  <th>Comment</th>
                  <th>Sentiment</th>
                  <th>Source</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((rv: any) => (
                  <tr key={rv.id}>
                    <td>{rv.customerName}</td>
                    <td>★ {rv.rating}/5</td>
                    <td className={styles.commentCell}>{rv.comment}</td>
                    <td style={{ textTransform: 'capitalize' }}>{rv.sentiment}</td>
                    <td>{rv.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {filteredRecords.length === 0 && (
            <div className={styles.emptyPreview}>
              <AlertCircle size={24} />
              <p>No records found matching the specified parameters. Change your filters above to preview records.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
