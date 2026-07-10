// ============================================
// RestaurantOS Mock Data — Employees, Customers, Inventory, Reservations, Notifications
// ============================================

// ---- Employees ----
export interface Employee {
  id: string;
  name: string;
  role: string;
  department: string;
  avatar: string;
  phone: string;
  email: string;
  status: 'active' | 'on-break' | 'off-duty' | 'on-leave';
  shift: string;
  joinDate: string;
  salary: number;
  performance: number; // 0-100
  attendance: number; // percentage
  leaves: { used: number; total: number };
}

export const employees: Employee[] = [
  { id: 'E001', name: 'Chef Ravi Kumar', role: 'Head Chef', department: 'Kitchen', avatar: '👨‍🍳', phone: '+91 98765 11111', email: 'ravi@restaurantos.com', status: 'active', shift: 'Morning (6AM-2PM)', joinDate: '2024-03-15', salary: 55000, performance: 95, attendance: 98, leaves: { used: 3, total: 18 } },
  { id: 'E002', name: 'Priya Sharma', role: 'Senior Waiter', department: 'Service', avatar: '👩‍💼', phone: '+91 98765 22222', email: 'priya@restaurantos.com', status: 'active', shift: 'Morning (9AM-5PM)', joinDate: '2024-06-20', salary: 28000, performance: 92, attendance: 96, leaves: { used: 5, total: 15 } },
  { id: 'E003', name: 'Amit Patel', role: 'Waiter', department: 'Service', avatar: '👨‍💼', phone: '+91 98765 33333', email: 'amit@restaurantos.com', status: 'active', shift: 'Evening (4PM-12AM)', joinDate: '2025-01-10', salary: 22000, performance: 85, attendance: 90, leaves: { used: 8, total: 15 } },
  { id: 'E004', name: 'Chef Meena Reddy', role: 'Sous Chef', department: 'Kitchen', avatar: '👩‍🍳', phone: '+91 98765 44444', email: 'meena@restaurantos.com', status: 'on-break', shift: 'Morning (6AM-2PM)', joinDate: '2024-08-01', salary: 42000, performance: 90, attendance: 94, leaves: { used: 4, total: 18 } },
  { id: 'E005', name: 'Rahul Verma', role: 'Cashier', department: 'Front', avatar: '🧑‍💻', phone: '+91 98765 55555', email: 'rahul@restaurantos.com', status: 'active', shift: 'Full Day (10AM-10PM)', joinDate: '2025-03-01', salary: 25000, performance: 88, attendance: 92, leaves: { used: 6, total: 12 } },
  { id: 'E006', name: 'Sunita Devi', role: 'Cleaner', department: 'Maintenance', avatar: '🧹', phone: '+91 98765 66666', email: 'sunita@restaurantos.com', status: 'active', shift: 'Morning (5AM-1PM)', joinDate: '2024-12-15', salary: 18000, performance: 82, attendance: 95, leaves: { used: 2, total: 12 } },
  { id: 'E007', name: 'Vikash Gupta', role: 'Manager', department: 'Management', avatar: '👔', phone: '+91 98765 77777', email: 'vikash@restaurantos.com', status: 'active', shift: 'Full Day (9AM-9PM)', joinDate: '2024-01-01', salary: 65000, performance: 94, attendance: 97, leaves: { used: 7, total: 20 } },
  { id: 'E008', name: 'Deepa Nair', role: 'Delivery Staff', department: 'Delivery', avatar: '🛵', phone: '+91 98765 88888', email: 'deepa@restaurantos.com', status: 'off-duty', shift: 'Evening (5PM-1AM)', joinDate: '2025-06-01', salary: 20000, performance: 78, attendance: 88, leaves: { used: 4, total: 12 } },
];

// ---- Customers ----
export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  avatar: string;
  visits: number;
  lifetimeSpend: number;
  avgSpend: number;
  favoriteItems: string[];
  lastVisit: string;
  membership: 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
  loyaltyPoints: number;
  birthday?: string;
  anniversary?: string;
  notes?: string;
}

export const customers: Customer[] = [
  { id: 'C001', name: 'Aisha Khan', phone: '+91 98765 43210', email: 'aisha@email.com', avatar: '👩', visits: 48, lifetimeSpend: 142500, avgSpend: 2968, favoriteItems: ['Butter Chicken', 'Garlic Naan'], lastVisit: '2026-07-09', membership: 'platinum', loyaltyPoints: 4280, birthday: '1992-03-15' },
  { id: 'C002', name: 'Raj Malhotra', phone: '+91 98765 43211', email: 'raj@email.com', avatar: '👨', visits: 32, lifetimeSpend: 98400, avgSpend: 3075, favoriteItems: ['Margherita Pizza', 'Pasta Alfredo'], lastVisit: '2026-07-09', membership: 'gold', loyaltyPoints: 2960, birthday: '1988-07-22' },
  { id: 'C003', name: 'Sneha Patel', phone: '+91 98765 43212', email: 'sneha@email.com', avatar: '👩', visits: 65, lifetimeSpend: 195000, avgSpend: 3000, favoriteItems: ['Chicken Biryani', 'Gulab Jamun'], lastVisit: '2026-07-09', membership: 'diamond', loyaltyPoints: 5850, birthday: '1995-11-08', anniversary: '2022-02-14' },
  { id: 'C004', name: 'Vikram Singh', phone: '+91 98765 43213', email: 'vikram@email.com', avatar: '👨', visits: 15, lifetimeSpend: 45000, avgSpend: 3000, favoriteItems: ['Fish & Chips', 'Caesar Salad'], lastVisit: '2026-07-08', membership: 'silver', loyaltyPoints: 1350, birthday: '1990-05-30' },
  { id: 'C005', name: 'Priya Sharma', phone: '+91 98765 43214', email: 'priyac@email.com', avatar: '👩', visits: 22, lifetimeSpend: 66000, avgSpend: 3000, favoriteItems: ['Paneer Tikka', 'Palak Paneer'], lastVisit: '2026-07-09', membership: 'gold', loyaltyPoints: 1980, birthday: '1993-09-12' },
  { id: 'C006', name: 'Arjun Mehta', phone: '+91 98765 43220', email: 'arjun@email.com', avatar: '👨', visits: 8, lifetimeSpend: 24000, avgSpend: 3000, favoriteItems: ['Chicken Biryani'], lastVisit: '2026-07-05', membership: 'bronze', loyaltyPoints: 720 },
  { id: 'C007', name: 'Kavita Nair', phone: '+91 98765 43219', email: 'kavita@email.com', avatar: '👩', visits: 42, lifetimeSpend: 126000, avgSpend: 3000, favoriteItems: ['Masala Dosa', 'Filter Coffee'], lastVisit: '2026-07-09', membership: 'platinum', loyaltyPoints: 3780, birthday: '1987-01-25', anniversary: '2015-12-10' },
  { id: 'C008', name: 'Rohan Kapoor', phone: '+91 98765 43221', email: 'rohan@email.com', avatar: '👨', visits: 5, lifetimeSpend: 15000, avgSpend: 3000, favoriteItems: ['Tandoori Chicken', 'Naan'], lastVisit: '2026-06-28', membership: 'bronze', loyaltyPoints: 450, notes: 'Allergic to nuts' },
];

// ---- Inventory ----
export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  image: string;
  quantity: number;
  unit: string;
  minQuantity: number;
  supplier: string;
  costPerUnit: number;
  expiryDate?: string;
  status: 'in-stock' | 'low-stock' | 'out-of-stock' | 'expired';
  lastRestocked: string;
}

export const inventory: InventoryItem[] = [
  { id: 'INV001', name: 'Chicken Breast', category: 'Meat', image: '🍗', quantity: 25, unit: 'kg', minQuantity: 10, supplier: 'Fresh Farms', costPerUnit: 280, expiryDate: '2026-07-12', status: 'in-stock', lastRestocked: '2026-07-08' },
  { id: 'INV002', name: 'Basmati Rice', category: 'Grains', image: '🍚', quantity: 50, unit: 'kg', minQuantity: 20, supplier: 'Royal Foods', costPerUnit: 120, status: 'in-stock', lastRestocked: '2026-07-05' },
  { id: 'INV003', name: 'Tomatoes', category: 'Vegetables', image: '🍅', quantity: 3, unit: 'kg', minQuantity: 10, supplier: 'Green Valley', costPerUnit: 40, expiryDate: '2026-07-11', status: 'low-stock', lastRestocked: '2026-07-07' },
  { id: 'INV004', name: 'Mozzarella Cheese', category: 'Dairy', image: '🧀', quantity: 8, unit: 'kg', minQuantity: 5, supplier: 'Dairy Fresh', costPerUnit: 650, expiryDate: '2026-07-15', status: 'in-stock', lastRestocked: '2026-07-06' },
  { id: 'INV005', name: 'Olive Oil', category: 'Oils', image: '🫒', quantity: 12, unit: 'L', minQuantity: 5, supplier: 'Mediterranean Imports', costPerUnit: 850, status: 'in-stock', lastRestocked: '2026-07-01' },
  { id: 'INV006', name: 'Paneer', category: 'Dairy', image: '🧈', quantity: 0, unit: 'kg', minQuantity: 8, supplier: 'Dairy Fresh', costPerUnit: 320, expiryDate: '2026-07-10', status: 'out-of-stock', lastRestocked: '2026-07-04' },
  { id: 'INV007', name: 'Onions', category: 'Vegetables', image: '🧅', quantity: 2, unit: 'kg', minQuantity: 15, supplier: 'Green Valley', costPerUnit: 35, status: 'low-stock', lastRestocked: '2026-07-06' },
  { id: 'INV008', name: 'Yogurt', category: 'Dairy', image: '🥛', quantity: 15, unit: 'L', minQuantity: 8, supplier: 'Dairy Fresh', costPerUnit: 60, expiryDate: '2026-07-08', status: 'expired', lastRestocked: '2026-07-03' },
  { id: 'INV009', name: 'Flour (Maida)', category: 'Grains', image: '🌾', quantity: 30, unit: 'kg', minQuantity: 15, supplier: 'Royal Foods', costPerUnit: 45, status: 'in-stock', lastRestocked: '2026-07-05' },
  { id: 'INV010', name: 'Fresh Cream', category: 'Dairy', image: '🍶', quantity: 5, unit: 'L', minQuantity: 8, supplier: 'Dairy Fresh', costPerUnit: 180, expiryDate: '2026-07-11', status: 'low-stock', lastRestocked: '2026-07-07' },
];

// ---- Reservations ----
export interface Reservation {
  id: string;
  customer: { name: string; phone: string };
  date: string;
  time: string;
  guests: number;
  table?: number;
  status: 'upcoming' | 'seated' | 'completed' | 'cancelled' | 'no-show';
  isVIP: boolean;
  notes?: string;
  source: 'online' | 'phone' | 'walk-in';
}

export const reservations: Reservation[] = [];

// ---- Notifications ----
export interface AppNotification {
  id: string;
  type: 'kitchen' | 'inventory' | 'payment' | 'reservation' | 'review' | 'staff' | 'order' | 'system';
  title: string;
  message: string;
  time: string;
  read: boolean;
  priority: 'low' | 'medium' | 'high' | 'critical';
  actionUrl?: string;
}

export const notifications: AppNotification[] = [
  { id: 'N001', type: 'inventory', title: 'Low Stock Alert', message: 'Tomatoes running low — only 3kg remaining', time: '8 min ago', read: false, priority: 'critical' },
  { id: 'N002', type: 'system', title: 'Backup Completed', message: 'Daily backup completed successfully', time: '5 hours ago', read: true, priority: 'low' },
];

// ---- Tables ----
export interface RestaurantTable {
  id: number;
  seats: number;
  shape: 'round' | 'square' | 'rectangle';
  status: 'available' | 'occupied' | 'reserved' | 'cleaning' | 'billing';
  position: { x: number; y: number };
  guests?: number;
  server?: string;
  currentOrder?: string;
  duration?: number; // minutes
  billAmount?: number;
}

export const tables: RestaurantTable[] = [
  { id: 1, seats: 2, shape: 'round', status: 'available', position: { x: 5, y: 5 } },
  { id: 2, seats: 2, shape: 'round', status: 'available', position: { x: 20, y: 5 } },
  { id: 3, seats: 4, shape: 'square', status: 'available', position: { x: 35, y: 5 } },
  { id: 4, seats: 4, shape: 'square', status: 'available', position: { x: 50, y: 5 } },
  { id: 5, seats: 4, shape: 'square', status: 'occupied', position: { x: 65, y: 5 }, guests: 4, server: 'Priya', currentOrder: '#1201', duration: 30, billAmount: 470 },
  { id: 6, seats: 2, shape: 'round', status: 'available', position: { x: 80, y: 5 } },
  { id: 7, seats: 6, shape: 'rectangle', status: 'available', position: { x: 5, y: 30 } },
  { id: 8, seats: 4, shape: 'square', status: 'available', position: { x: 25, y: 30 } },
  { id: 9, seats: 2, shape: 'round', status: 'available', position: { x: 45, y: 30 } },
  { id: 10, seats: 4, shape: 'square', status: 'available', position: { x: 60, y: 30 } },
  { id: 11, seats: 2, shape: 'round', status: 'available', position: { x: 80, y: 30 } },
  { id: 12, seats: 6, shape: 'rectangle', status: 'available', position: { x: 5, y: 55 } },
  { id: 13, seats: 4, shape: 'square', status: 'available', position: { x: 30, y: 55 } },
  { id: 14, seats: 2, shape: 'round', status: 'available', position: { x: 50, y: 55 } },
  { id: 15, seats: 8, shape: 'rectangle', status: 'available', position: { x: 65, y: 55 } },
  { id: 16, seats: 10, shape: 'rectangle', status: 'available', position: { x: 5, y: 80 } },
  { id: 17, seats: 4, shape: 'square', status: 'available', position: { x: 35, y: 80 } },
  { id: 18, seats: 2, shape: 'round', status: 'available', position: { x: 55, y: 80 } },
  { id: 19, seats: 4, shape: 'square', status: 'available', position: { x: 70, y: 80 } },
  { id: 20, seats: 6, shape: 'rectangle', status: 'available', position: { x: 85, y: 80 } },
];
