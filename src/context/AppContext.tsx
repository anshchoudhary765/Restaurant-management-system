import React, { createContext, useContext, useState, useEffect } from 'react';
import { Order, OrderStatus } from '../data/mockOrders';
import { tables as initialTables, RestaurantTable } from '../data/mockData';
import { menuItems as initialMenuItems, MenuItem } from '../data/mockMenu';
import { supabase } from '../lib/supabaseClient';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  brand?: string;
  customizations?: string[];
}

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
  windowPreference?: boolean;
  outdoorSeating?: boolean;
}

export interface Review {
  id: string;
  customerName: string;
  rating: number;
  comment: string;
  sentiment: 'positive' | 'neutral' | 'negative';
  source: 'Google' | 'Swiggy' | 'Zomato' | 'Website';
  time: string;
  reply?: string;
}

export interface UserProfile {
  name: string;
  phone: string;
  email: string;
  membership: 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
  loyaltyPoints: number;
  lifetimeSpend: number;
  role: 'admin' | 'manager' | 'kitchen_staff' | 'customer';
  password?: string;
}

interface AppContextType {
  orders: Order[];
  reservations: Reservation[];
  reviews: Review[];
  tables: RestaurantTable[];
  menuItems: MenuItem[];
  cart: CartItem[];
  userProfile: UserProfile;
  currentUser: UserProfile | null;
  addOrder: (order: Order) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus, chef?: string, waiter?: string) => void;
  addReservation: (res: Omit<Reservation, 'id' | 'status' | 'isVIP'>) => void;
  updateReservationStatus: (resId: string, status: Reservation['status']) => void;
  addReview: (review: Omit<Review, 'id' | 'time' | 'sentiment'>) => void;
  replyToReview: (reviewId: string, replyText: string) => void;
  addToCart: (item: CartItem) => void;
  removeFromCart: (itemId: string) => void;
  updateCartQty: (itemId: string, qty: number) => void;
  clearCart: () => void;
  updateUserProfile: (profile: Partial<UserProfile>) => void;
  addLoyaltyPoints: (points: number) => void;
  login: (usernameOrEmail: string, password: string) => Promise<boolean>;
  logout: () => void;
  signup: (name: string, email: string, phone: string, password: string, role?: 'admin' | 'manager' | 'kitchen_staff' | 'customer') => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Helper: convert a flat Supabase row into the nested Order shape used by the UI
const rowToOrder = (row: Record<string, unknown>): Order => ({
  id: row.id as string,
  orderNumber: row.order_number as string,
  customer: { name: row.customer_name as string, phone: (row.customer_phone as string) ?? '' },
  items: (row.items as Order['items']) ?? [],
  orderType: row.order_type as Order['orderType'],
  status: row.status as Order['status'],
  priority: row.priority as Order['priority'],
  paymentStatus: row.payment_status as Order['paymentStatus'],
  paymentMethod: row.payment_method as string | undefined,
  total: row.total as number,
  tax: row.tax as number,
  discount: row.discount as number,
  estimatedTime: row.estimated_time as number,
  chef: row.chef as string | undefined,
  waiter: row.waiter as string | undefined,
  table: row.table as number | undefined,
  notes: row.notes as string | undefined,
  createdAt: row.created_at as string,
  updatedAt: row.updated_at as string,
});

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [tables, setTables] = useState<RestaurantTable[]>(initialTables);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(initialMenuItems);
  const [cart, setCart] = useState<CartItem[]>([]);
  
  const [reservations, setReservations] = useState<Reservation[]>([]);

  const [reviews, setReviews] = useState<Review[]>([]);

  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('restaurantOS_currentUser');
    return saved ? JSON.parse(saved) : null;
  });

  // ── Supabase: initial fetch + real-time subscription for orders ──────────
  useEffect(() => {
    // 1. Fetch all existing orders from Supabase
    supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) {
          console.error('Error fetching orders from Supabase:', error.message);
        } else if (data) {
          setOrders(data.map(rowToOrder));
        }
      });

    // 2. Subscribe to real-time INSERT / UPDATE events on the orders table
    const channel = supabase
      .channel('orders-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'orders' },
        (payload) => {
          setOrders(prev => {
            if (prev.some(o => o.id === (payload.new as Record<string, unknown>).id)) return prev;
            return [rowToOrder(payload.new as Record<string, unknown>), ...prev];
          });
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'orders' },
        (payload) => {
          setOrders(prev =>
            prev.map(o => (o.id === (payload.new as Record<string, unknown>).id ? rowToOrder(payload.new as Record<string, unknown>) : o))
          );
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  // ── Seed default demo accounts into localStorage if not exist ─────────────
  useEffect(() => {
    const savedUsers = localStorage.getItem('restaurantOS_users');
    if (!savedUsers) {
      const defaultUsers: UserProfile[] = [
        {
          name: 'Admin Manager',
          email: 'admin',
          phone: '+91 99999 88888',
          membership: 'platinum',
          loyaltyPoints: 5000,
          lifetimeSpend: 250000,
          role: 'admin',
          password: '123'
        },
        {
          name: 'Restaurant Manager',
          email: 'manager',
          phone: '+91 99999 77777',
          membership: 'gold',
          loyaltyPoints: 0,
          lifetimeSpend: 0,
          role: 'manager',
          password: '123'
        },
        {
          name: 'Chef Ravi (Kitchen Staff)',
          email: 'kitchen',
          phone: '+91 99999 66666',
          membership: 'bronze',
          loyaltyPoints: 0,
          lifetimeSpend: 0,
          role: 'kitchen_staff',
          password: '123'
        },
        {
          name: 'Demo Customer',
          email: 'customer',
          phone: '+91 98765 00000',
          membership: 'gold',
          loyaltyPoints: 1200,
          lifetimeSpend: 34500,
          role: 'customer',
          password: '123'
        }
      ];
      localStorage.setItem('restaurantOS_users', JSON.stringify(defaultUsers));
    }
  }, []);

  // Compute active user profile (fallback to Guest Diner if not logged in)
  const userProfile: UserProfile = currentUser || {
    name: 'Guest Diner',
    phone: '',
    email: '',
    membership: 'bronze',
    loyaltyPoints: 0,
    lifetimeSpend: 0,
    role: 'customer'
  };

  // Keep tables synced with orders
  useEffect(() => {
    setTables(prevTables => {
      return prevTables.map(t => {
        const activeOrder = orders.find(o => o.table === t.id && ['preparing', 'accepted', 'pending', 'ready'].includes(o.status));
        if (activeOrder) {
          return {
            ...t,
            status: activeOrder.status === 'ready' ? 'billing' : 'occupied',
            guests: activeOrder.items.length * 2, // mock count
            billAmount: activeOrder.total,
            currentOrder: activeOrder.orderNumber,
          };
        }
        return {
          ...t,
          status: t.status === 'occupied' || t.status === 'billing' ? 'available' : t.status,
          guests: undefined,
          billAmount: undefined,
          currentOrder: undefined,
        };
      });
    });
  }, [orders]);

  const addOrder = async (order: Order) => {
    // Optimistic local update
    setOrders(prev => [order, ...prev]);
    // Persist to Supabase (real-time will sync to admin)
    const { error } = await supabase.from('orders').insert({
      id: order.id,
      order_number: order.orderNumber,
      customer_name: order.customer.name,
      customer_phone: order.customer.phone,
      items: order.items,
      order_type: order.orderType,
      status: order.status,
      priority: order.priority,
      payment_status: order.paymentStatus,
      payment_method: order.paymentMethod,
      total: order.total,
      tax: order.tax,
      discount: order.discount,
      estimated_time: order.estimatedTime,
      chef: order.chef,
      waiter: order.waiter,
      table: order.table,
      notes: order.notes,
      created_at: order.createdAt,
      updated_at: order.updatedAt,
    });
    if (error) console.error('Failed to save order to Supabase:', error.message);
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus, chef?: string, waiter?: string) => {
    // Optimistic local update
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        return { ...o, status, ...(chef && { chef }), ...(waiter && { waiter }), updatedAt: new Date().toISOString() };
      }
      return o;
    }));
    // Persist to Supabase
    const updates: Record<string, unknown> = { status, updated_at: new Date().toISOString() };
    if (chef) updates.chef = chef;
    if (waiter) updates.waiter = waiter;
    const { error } = await supabase.from('orders').update(updates).eq('id', orderId);
    if (error) console.error('Failed to update order in Supabase:', error.message);
  };

  const addReservation = (res: Omit<Reservation, 'id' | 'status' | 'isVIP'>) => {
    const newRes: Reservation = {
      ...res,
      id: `RES00${reservations.length + 1}`,
      status: 'upcoming',
      isVIP: userProfile.membership === 'platinum' || userProfile.membership === 'diamond',
    };
    setReservations(prev => [newRes, ...prev]);
  };

  const updateReservationStatus = (resId: string, status: Reservation['status']) => {
    setReservations(prev => prev.map(r => r.id === resId ? { ...r, status } : r));
  };

  const addReview = (review: Omit<Review, 'id' | 'time' | 'sentiment'>) => {
    const sentiment = review.rating >= 4 ? 'positive' : review.rating <= 2 ? 'negative' : 'neutral';
    const newReview: Review = {
      ...review,
      id: `REV00${reviews.length + 1}`,
      time: 'Just now',
      sentiment,
    };
    setReviews(prev => [newReview, ...prev]);
  };

  const replyToReview = (reviewId: string, replyText: string) => {
    setReviews(prev => prev.map(r => r.id === reviewId ? { ...r, reply: replyText } : r));
  };

  const addToCart = (item: CartItem) => {
    setCart(prev => {
      const existing = prev.find(c => c.id === item.id);
      if (existing) {
        return prev.map(c => c.id === item.id ? { ...c, quantity: c.quantity + item.quantity } : c);
      }
      return [...prev, item];
    });
  };

  const removeFromCart = (itemId: string) => {
    setCart(prev => prev.filter(c => c.id !== itemId));
  };

  const updateCartQty = (itemId: string, qty: number) => {
    setCart(prev => prev.map(c => c.id === itemId ? { ...c, quantity: qty } : c).filter(c => c.quantity > 0));
  };

  const clearCart = () => {
    setCart([]);
  };

  const updateUserProfile = (profile: Partial<UserProfile>) => {
    if (!currentUser) return;
    const updated = { ...currentUser, ...profile };
    setCurrentUser(updated);
    localStorage.setItem('restaurantOS_currentUser', JSON.stringify(updated));

    // Also update in users database
    const savedUsers = localStorage.getItem('restaurantOS_users');
    if (savedUsers) {
      const usersList: UserProfile[] = JSON.parse(savedUsers);
      const updatedList = usersList.map(u => u.email === currentUser.email ? { ...u, ...profile } : u);
      localStorage.setItem('restaurantOS_users', JSON.stringify(updatedList));
    }
  };

  const addLoyaltyPoints = (points: number) => {
    if (!currentUser) return;
    const newPoints = currentUser.loyaltyPoints + points;
    let membership = currentUser.membership;
    if (newPoints > 5000) membership = 'diamond';
    else if (newPoints > 3000) membership = 'platinum';
    else if (newPoints > 1500) membership = 'gold';
    else if (newPoints > 500) membership = 'silver';

    updateUserProfile({
      loyaltyPoints: newPoints,
      membership,
    });
  };

  const login = async (usernameOrEmail: string, password: string): Promise<boolean> => {
    const savedUsers = localStorage.getItem('restaurantOS_users');
    const usersList: UserProfile[] = savedUsers ? JSON.parse(savedUsers) : [];
    
    const matched = usersList.find(
      u => (u.email.toLowerCase() === usernameOrEmail.toLowerCase() || 
            u.name.toLowerCase() === usernameOrEmail.toLowerCase()) && 
           u.password === password
    );

    if (matched) {
      setCurrentUser(matched);
      localStorage.setItem('restaurantOS_currentUser', JSON.stringify(matched));
      return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('restaurantOS_currentUser');
  };

  const signup = (name: string, email: string, phone: string, password: string, role: 'admin' | 'manager' | 'kitchen_staff' | 'customer' = 'customer') => {
    const newUser: UserProfile = {
      name,
      email,
      phone,
      membership: 'bronze',
      loyaltyPoints: 100, // starting welcome points
      lifetimeSpend: 0,
      role,
      password
    };

    const savedUsers = localStorage.getItem('restaurantOS_users');
    const usersList: UserProfile[] = savedUsers ? JSON.parse(savedUsers) : [];
    
    const updatedList = [...usersList.filter(u => u.email.toLowerCase() !== email.toLowerCase()), newUser];
    localStorage.setItem('restaurantOS_users', JSON.stringify(updatedList));

    setCurrentUser(newUser);
    localStorage.setItem('restaurantOS_currentUser', JSON.stringify(newUser));
  };

  return (
    <AppContext.Provider value={{
      orders, reservations, reviews, tables, menuItems, cart, userProfile, currentUser,
      addOrder, updateOrderStatus, addReservation, updateReservationStatus,
      addReview, replyToReview, addToCart, removeFromCart, updateCartQty, clearCart,
      updateUserProfile, addLoyaltyPoints, login, logout, signup
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
