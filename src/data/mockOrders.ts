// ============================================
// RestaurantOS Mock Data — Orders
// ============================================

export type OrderStatus = 'pending' | 'accepted' | 'preparing' | 'ready' | 'completed' | 'cancelled' | 'refunded' | 'scheduled';
export type OrderType = 'dine-in' | 'takeaway' | 'delivery' | 'cloud-kitchen';
export type PaymentStatus = 'paid' | 'unpaid' | 'partial' | 'refunded';
export type Priority = 'normal' | 'high' | 'urgent';

export interface OrderItem {
  menuItemId?: string;
  name: string;
  quantity: number;
  price: number;
  modifiers?: string[];
  notes?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customer: { name: string; phone: string; avatar?: string };
  customer_id?: string;
  items: OrderItem[];
  orderType: OrderType;
  status: OrderStatus;
  priority: Priority;
  paymentStatus: PaymentStatus;
  paymentMethod?: string;
  total: number;
  tax: number;
  discount: number;
  estimatedTime: number; // minutes
  chef?: string;
  waiter?: string;
  table?: number;
  deliveryPartner?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export const orders: Order[] = [
  {
    id: 'ORD001',
    orderNumber: '#1201',
    customer: { name: 'Vikash Gupta', phone: '+91 98765 00000' },
    items: [
      { name: 'Butter Chicken Bowl', quantity: 1, price: 350 },
      { name: 'Garlic Naan', quantity: 2, price: 60 },
    ],
    orderType: 'dine-in',
    status: 'preparing',
    priority: 'normal',
    paymentStatus: 'unpaid',
    total: 470,
    tax: 84.6,
    discount: 0,
    estimatedTime: 15,
    chef: 'Chef Ravi',
    waiter: 'Priya',
    table: 5,
    createdAt: '2026-07-09T11:30:00Z',
    updatedAt: '2026-07-09T11:35:00Z',
  }
];
