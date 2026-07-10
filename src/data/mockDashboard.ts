// ============================================
// RestaurantOS Mock Data — Dashboard
// ============================================

export const dashboardStats = {
  todaysRevenue: 48750,
  todaysOrders: 186,
  pendingOrders: 12,
  kitchenQueue: 8,
  cloudOrders: 34,
  takeawayOrders: 28,
  deliveryOrders: 45,
  tableOccupancy: 72,
  customerSatisfaction: 94,
  averageRating: 4.6,
  repeatCustomers: 63,
  activeStaff: 18,
  inventoryAlerts: 5,
  avgOrderValue: 262,
};

export const hourlyRevenue = [
  { hour: '6AM', revenue: 1200 },
  { hour: '7AM', revenue: 2800 },
  { hour: '8AM', revenue: 4200 },
  { hour: '9AM', revenue: 3600 },
  { hour: '10AM', revenue: 2900 },
  { hour: '11AM', revenue: 5100 },
  { hour: '12PM', revenue: 8900 },
  { hour: '1PM', revenue: 9200 },
  { hour: '2PM', revenue: 6800 },
  { hour: '3PM', revenue: 4100 },
  { hour: '4PM', revenue: 3200 },
  { hour: '5PM', revenue: 4500 },
  { hour: '6PM', revenue: 7200 },
  { hour: '7PM', revenue: 9800 },
  { hour: '8PM', revenue: 11200 },
  { hour: '9PM', revenue: 8600 },
  { hour: '10PM', revenue: 5400 },
  { hour: '11PM', revenue: 2100 },
];

export const weeklyRevenue = [
  { day: 'Mon', revenue: 42000, orders: 158 },
  { day: 'Tue', revenue: 38500, orders: 142 },
  { day: 'Wed', revenue: 45200, orders: 170 },
  { day: 'Thu', revenue: 41800, orders: 155 },
  { day: 'Fri', revenue: 58600, orders: 218 },
  { day: 'Sat', revenue: 67300, orders: 252 },
  { day: 'Sun', revenue: 52100, orders: 195 },
];

export const monthlyRevenue = [
  { month: 'Jan', revenue: 1250000, expenses: 820000 },
  { month: 'Feb', revenue: 1180000, expenses: 780000 },
  { month: 'Mar', revenue: 1420000, expenses: 910000 },
  { month: 'Apr', revenue: 1380000, expenses: 870000 },
  { month: 'May', revenue: 1560000, expenses: 940000 },
  { month: 'Jun', revenue: 1620000, expenses: 980000 },
  { month: 'Jul', revenue: 1480000, expenses: 920000 },
  { month: 'Aug', revenue: 1390000, expenses: 860000 },
  { month: 'Sep', revenue: 1520000, expenses: 930000 },
  { month: 'Oct', revenue: 1680000, expenses: 1010000 },
  { month: 'Nov', revenue: 1750000, expenses: 1050000 },
  { month: 'Dec', revenue: 1920000, expenses: 1120000 },
];

export const popularItems = [
  { name: 'Butter Chicken', orders: 342, revenue: 102600, trend: 12 },
  { name: 'Margherita Pizza', orders: 298, revenue: 74500, trend: 8 },
  { name: 'Chicken Biryani', orders: 275, revenue: 82500, trend: 15 },
  { name: 'Paneer Tikka', orders: 234, revenue: 58500, trend: -3 },
  { name: 'Caesar Salad', orders: 198, revenue: 39600, trend: 22 },
  { name: 'Fish & Chips', orders: 187, revenue: 56100, trend: 5 },
  { name: 'Chocolate Lava Cake', orders: 156, revenue: 39000, trend: 18 },
  { name: 'Garlic Naan', orders: 412, revenue: 20600, trend: 2 },
];

export const orderSources = [
  { name: 'Dine-in', value: 42, color: '#10B981' },
  { name: 'Delivery', value: 28, color: '#3B82F6' },
  { name: 'Takeaway', value: 18, color: '#F59E0B' },
  { name: 'Cloud Kitchen', value: 12, color: '#8B5CF6' },
];

export const paymentMethods = [
  { name: 'UPI', value: 45, color: '#10B981' },
  { name: 'Card', value: 25, color: '#3B82F6' },
  { name: 'Cash', value: 20, color: '#F59E0B' },
  { name: 'Wallet', value: 10, color: '#8B5CF6' },
];

export const peakHoursHeatmap = [
  // [day(0-6), hour(0-23), intensity(0-100)]
  { day: 'Mon', hours: [10, 15, 30, 25, 20, 18, 22, 35, 55, 65, 75, 92, 95, 80, 55, 40, 45, 60, 78, 88, 82, 60, 35, 15] },
  { day: 'Tue', hours: [8, 12, 28, 22, 18, 15, 20, 32, 50, 60, 70, 88, 90, 75, 50, 38, 42, 58, 72, 85, 78, 55, 30, 12] },
  { day: 'Wed', hours: [12, 18, 32, 28, 22, 20, 25, 38, 58, 68, 78, 95, 98, 85, 58, 42, 48, 65, 82, 92, 85, 62, 38, 18] },
  { day: 'Thu', hours: [10, 15, 30, 25, 20, 18, 22, 35, 55, 65, 75, 90, 92, 78, 55, 40, 45, 62, 80, 90, 82, 58, 35, 15] },
  { day: 'Fri', hours: [15, 20, 35, 30, 25, 22, 28, 42, 62, 72, 82, 95, 98, 88, 62, 48, 55, 72, 90, 98, 95, 75, 45, 22] },
  { day: 'Sat', hours: [20, 25, 38, 35, 28, 25, 30, 48, 68, 78, 88, 98, 100, 92, 68, 52, 58, 78, 95, 100, 98, 80, 50, 28] },
  { day: 'Sun', hours: [18, 22, 35, 32, 25, 22, 28, 45, 65, 75, 85, 95, 98, 88, 65, 48, 55, 72, 88, 95, 90, 72, 42, 22] },
];

export const activityFeed = [
  { id: 1, type: 'order', message: 'Table 5 placed an order', time: '2 min ago', icon: 'receipt' },
  { id: 2, type: 'delivery', message: 'Swiggy order #8842 received', time: '4 min ago', icon: 'truck' },
  { id: 3, type: 'inventory', message: 'Tomatoes running low (2kg left)', time: '8 min ago', icon: 'alert-triangle' },
  { id: 4, type: 'kitchen', message: 'Chef completed Order #512', time: '12 min ago', icon: 'chef-hat' },
  { id: 5, type: 'employee', message: 'Rahul clocked in for evening shift', time: '15 min ago', icon: 'user-check' },
  { id: 6, type: 'reservation', message: 'New reservation: 4 guests at 8PM', time: '20 min ago', icon: 'calendar' },
  { id: 7, type: 'review', message: 'New 5-star review on Google', time: '25 min ago', icon: 'star' },
  { id: 8, type: 'payment', message: 'Payment of ₹4,250 received (UPI)', time: '30 min ago', icon: 'credit-card' },
  { id: 9, type: 'kitchen', message: 'Kitchen delayed on Order #508', time: '35 min ago', icon: 'clock' },
  { id: 10, type: 'order', message: 'Takeaway order #1205 ready for pickup', time: '40 min ago', icon: 'package' },
];

export const customerGrowth = [
  { month: 'Jan', newCustomers: 120, returning: 340 },
  { month: 'Feb', newCustomers: 145, returning: 365 },
  { month: 'Mar', newCustomers: 168, returning: 392 },
  { month: 'Apr', newCustomers: 155, returning: 410 },
  { month: 'May', newCustomers: 182, returning: 438 },
  { month: 'Jun', newCustomers: 198, returning: 465 },
  { month: 'Jul', newCustomers: 175, returning: 445 },
  { month: 'Aug', newCustomers: 162, returning: 420 },
  { month: 'Sep', newCustomers: 190, returning: 458 },
  { month: 'Oct', newCustomers: 210, returning: 485 },
  { month: 'Nov', newCustomers: 225, returning: 510 },
  { month: 'Dec', newCustomers: 248, returning: 540 },
];
