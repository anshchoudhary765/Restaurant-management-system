import React, { createContext, useContext, useState, useEffect } from 'react';
import { orders as initialOrders, Order, OrderStatus, OrderItem } from '../data/mockOrders';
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
  id?: string;
  name: string;
  phone: string;
  email: string;
  membership: 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
  loyaltyPoints: number;
  lifetimeSpend: number;
  role: 'admin' | 'customer' | 'manager' | 'kitchen_staff' | 'cashier' | 'waiter';
  walletBalance: number;
  password?: string;
}

export interface GiftCard {
  id: string;
  code: string;
  amount: number;
  design: string;
  recipientName: string;
  recipientEmail: string;
  note: string;
  purchasedBy?: string;
  purchasedByName?: string;
  purchasedByEmail?: string;
  redeemed: boolean;
  redeemedBy?: string;
  redeemedByName?: string;
  redeemedAt?: string;
  createdAt: string;
}

export interface CateringRequest {
  id: string;
  customerName: string;
  customerPhone?: string;
  customerEmail?: string;
  guests: number;
  tier: string;
  serviceType: string;
  total: number;
  status: string;
  notes?: string;
  eventDate?: string;
  createdAt: string;
}

interface AppContextType {
  orders: Order[];
  reservations: Reservation[];
  reviews: Review[];
  tables: RestaurantTable[];
  menuItems: MenuItem[];
  cart: CartItem[];
  giftCards: GiftCard[];
  cateringRequests: CateringRequest[];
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
  updateUserProfile: (profile: Partial<UserProfile>) => Promise<void>;
  addLoyaltyPoints: (points: number) => void;
  purchaseGiftCard: (amount: number, design: string, recipientName: string, recipientEmail: string, note: string) => Promise<string | null>;
  redeemGiftCard: (code: string) => Promise<{ success: boolean; amount?: number; error?: string }>;
  submitCateringRequest: (req: Omit<CateringRequest, 'id' | 'status' | 'createdAt'>) => Promise<void>;
  addWalletFunds: (amount: number) => Promise<void>;
  redeemGiftCardToWallet: (code: string) => Promise<{ success: boolean; amount?: number; error?: string }>;
  login: (usernameOrEmail: string, password: string) => Promise<boolean>;
  logout: () => void;
  signup: (name: string, email: string, phone: string, password: string, role?: 'admin' | 'customer' | 'manager' | 'kitchen_staff' | 'cashier' | 'waiter') => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Check if environment variables for Supabase are present
const isSupabaseActive = !!import.meta.env.VITE_SUPABASE_URL && !!import.meta.env.VITE_SUPABASE_ANON_KEY;

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [tables, setTables] = useState<RestaurantTable[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [giftCards, setGiftCards] = useState<GiftCard[]>([]);
  const [cateringRequests, setCateringRequests] = useState<CateringRequest[]>([]);

  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('restaurantOS_currentUser');
    if (saved) {
      const u = JSON.parse(saved);
      if (u.walletBalance === undefined) u.walletBalance = 0;
      return u;
    }
    return null;
  });

  // Seed default demo accounts into localStorage if not exist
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
          walletBalance: 2500,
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
          walletBalance: 500,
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
    role: 'customer',
    walletBalance: 0
  };

  // --- Supabase Init and Real-time Listeners ---
  useEffect(() => {
    if (!isSupabaseActive) return;

    const fetchDatabase = async () => {
      // 1. Fetch & Seed Menu Items
      let { data: menuData } = await supabase.from('menu_items').select('*');
      if (!menuData || menuData.length === 0) {
        console.log('Database menu_items empty, seeding default menu...');
        for (const item of initialMenuItems) {
          await supabase.from('menu_items').insert({
            id: item.id,
            name: item.name,
            category: item.category,
            price: item.price,
            discount_price: item.discountPrice,
            image_url: item.image,
            description: item.description,
            prep_time: item.prepTime,
            calories: item.calories,
            is_veg: item.isVeg,
            in_stock: item.inStock,
            available: item.available,
            rating: item.rating,
            total_orders: item.totalOrders,
            tags: item.tags,
            badges: item.badges,
            variants: item.variants,
            add_ons: item.addOns
          });
        }
        const { data: refetched } = await supabase.from('menu_items').select('*');
        menuData = refetched || [];
      }

      if (menuData) {
        setMenuItems(menuData.map(m => ({
          id: m.id,
          name: m.name,
          category: m.category,
          price: Number(m.price),
          discountPrice: m.discount_price ? Number(m.discount_price) : undefined,
          image: m.image_url || '',
          description: m.description || '',
          prepTime: m.prep_time,
          calories: m.calories || 0,
          isVeg: m.is_veg,
          inStock: m.in_stock,
          available: m.available,
          rating: Number(m.rating),
          totalOrders: m.total_orders,
          tags: m.tags || [],
          badges: m.badges || [],
          variants: m.variants || [],
          addOns: m.add_ons || []
        })));
      }

      // 2. Fetch & Seed Tables
      let { data: tableData } = await supabase.from('restaurant_tables').select('*');
      if (!tableData || tableData.length === 0) {
        console.log('Database restaurant_tables empty, seeding table layout...');
        for (const t of initialTables) {
          await supabase.from('restaurant_tables').insert({
            id: t.id,
            seats: t.seats,
            shape: t.shape,
            status: t.status,
            x_pos: t.position.x,
            y_pos: t.position.y,
            guests: t.guests,
            server: t.server,
            current_order: t.currentOrder,
            duration: t.duration,
            bill_amount: t.billAmount
          });
        }
        const { data: refetchedTables } = await supabase.from('restaurant_tables').select('*');
        tableData = refetchedTables || [];
      }

      if (tableData) {
        setTables(tableData.map(t => ({
          id: t.id,
          seats: t.seats,
          shape: t.shape,
          status: t.status,
          position: { x: Number(t.x_pos), y: Number(t.y_pos) },
          guests: t.guests || undefined,
          server: t.server || undefined,
          currentOrder: t.current_order || undefined,
          duration: t.duration || undefined,
          billAmount: t.bill_amount ? Number(t.bill_amount) : undefined
        })));
      }

      // 3. Fetch Orders & nested OrderItems (with automatic seeding)
      let { data: dbOrders } = await supabase.from('orders').select('*, order_items(*)').order('created_at', { ascending: false });
      if (!dbOrders || dbOrders.length === 0) {
        console.log('Database orders empty, seeding default orders...');
        for (const o of initialOrders) {
          await supabase.from('orders').insert({
            id: o.id,
            order_number: o.orderNumber,
            customer_name: o.customer.name,
            customer_phone: o.customer.phone,
            order_type: o.orderType,
            status: o.status,
            priority: o.priority,
            payment_status: o.paymentStatus,
            payment_method: o.paymentMethod,
            total: o.total,
            tax: o.tax,
            discount: o.discount,
            estimated_time: o.estimatedTime,
            chef: o.chef,
            waiter: o.waiter,
            table_number: o.table,
            delivery_partner: o.deliveryPartner,
            notes: o.notes,
            created_at: o.createdAt,
            updated_at: o.updatedAt
          });

          for (const item of o.items) {
            const dbMenuItemId = (menuData || []).find(mi => mi.name.toLowerCase() === item.name.toLowerCase())?.id || null;
            await supabase.from('order_items').insert({
              order_id: o.id,
              menu_item_id: dbMenuItemId,
              name: item.name,
              quantity: item.quantity,
              price: item.price,
              modifiers: item.modifiers || [],
              notes: item.notes || ''
            });
          }
        }
        const { data: refetchedOrders } = await supabase.from('orders').select('*, order_items(*)').order('created_at', { ascending: false });
        dbOrders = refetchedOrders || [];
      }

      if (dbOrders) {
        setOrders(dbOrders.map(o => ({
          id: o.id,
          orderNumber: o.order_number,
          customer: { name: o.customer_name, phone: o.customer_phone },
          customer_id: o.customer_id,
          orderType: o.order_type,
          status: o.status,
          priority: o.priority,
          paymentStatus: o.payment_status,
          paymentMethod: o.payment_method,
          total: Number(o.total),
          tax: Number(o.tax),
          discount: Number(o.discount),
          estimatedTime: o.estimated_time,
          chef: o.chef || undefined,
          waiter: o.waiter || undefined,
          table: o.table_number || undefined,
          deliveryPartner: o.delivery_partner || undefined,
          notes: o.notes || undefined,
          createdAt: o.created_at,
          updatedAt: o.updated_at,
          items: (o.order_items || []).map((oi: any) => ({
            name: oi.name,
            quantity: oi.quantity,
            price: Number(oi.price),
            modifiers: oi.modifiers || [],
            notes: oi.notes || ''
          }))
        })));
      }

      // 4. Fetch & Seed Reservations
      let { data: dbRes } = await supabase.from('reservations').select('*').order('created_at', { ascending: false });
      if (!dbRes || dbRes.length === 0) {
        console.log('Database reservations empty, seeding default reservations...');
        const seedReservations = [
          { id: 'RES001', customer_name: 'Aman Verma', customer_phone: '+91 98765 44444', date: '2026-07-15', time: '19:30', guests: 4, table_number: 2, status: 'confirmed', is_vip: false, notes: 'Window table preferred', source: 'online', window_preference: true, outdoor_seating: false },
          { id: 'RES002', customer_name: 'Vikash Gupta', customer_phone: '+91 99999 88888', date: '2026-07-16', time: '20:30', guests: 8, table_number: 5, status: 'confirmed', is_vip: true, notes: 'VIP dinner', source: 'phone', window_preference: false, outdoor_seating: false }
        ];
        for (const r of seedReservations) {
          await supabase.from('reservations').insert(r);
        }
        const { data: refetchedRes } = await supabase.from('reservations').select('*').order('created_at', { ascending: false });
        dbRes = refetchedRes || [];
      }

      if (dbRes) {
        setReservations(dbRes.map(r => ({
          id: r.id,
          customer: { name: r.customer_name, phone: r.customer_phone },
          date: r.date,
          time: r.time,
          guests: r.guests,
          table: r.table_number || undefined,
          status: r.status,
          isVIP: r.is_vip,
          notes: r.notes || undefined,
          source: r.source,
          windowPreference: r.window_preference,
          outdoorSeating: r.outdoor_seating
        })));
      }

      // 5. Fetch & Seed Reviews
      let { data: dbReviews } = await supabase.from('reviews').select('*').order('created_at', { ascending: false });
      if (!dbReviews || dbReviews.length === 0) {
        console.log('Database reviews empty, seeding default reviews...');
        const seedReviews = [
          { id: 'REV001', customer_name: 'Aarav Mehta', rating: 5, comment: 'The Butter Chicken was absolutely divine! Best dining experience in Cyber Hub.', sentiment: 'positive', source: 'Google' },
          { id: 'REV002', customer_name: 'Neha Sharma', rating: 4, comment: 'Great ambience and prompt service. The garlic naan was super soft.', sentiment: 'positive', source: 'Zomato' },
          { id: 'REV003', customer_name: 'Rohan Gupta', rating: 2, comment: 'Food was decent but the wait time was too long. Need to improve queue management.', sentiment: 'negative', source: 'Website' }
        ];
        for (const rv of seedReviews) {
          await supabase.from('reviews').insert(rv);
        }
        const { data: refetchedReviews } = await supabase.from('reviews').select('*').order('created_at', { ascending: false });
        dbReviews = refetchedReviews || [];
      }

      if (dbReviews) {
        setReviews(dbReviews.map(r => ({
          id: r.id,
          customerName: r.customer_name,
          rating: Number(r.rating),
          comment: r.comment || '',
          sentiment: r.sentiment || 'neutral',
          source: r.source || 'Website',
          time: new Date(r.created_at).toLocaleDateString(),
          reply: r.reply || undefined
        })));
      }

      // 6. Fetch Gift Cards
      const { data: dbGiftCards, error: gcError } = await supabase.from('gift_cards').select('*').order('created_at', { ascending: false });
      if (gcError && gcError.message?.includes('does not exist')) {
        console.warn('Supabase Migration Notice: "gift_cards" table does not exist yet. Please execute supabase_migration_v2.sql in your Supabase SQL Editor.');
      } else if (dbGiftCards) {
        setGiftCards(dbGiftCards.map(gc => ({
          id: gc.id,
          code: gc.code,
          amount: Number(gc.amount),
          design: gc.design || 'classic',
          recipientName: gc.recipient_name || '',
          recipientEmail: gc.recipient_email || '',
          note: gc.note || '',
          purchasedBy: gc.purchased_by || undefined,
          purchasedByName: gc.purchased_by_name || undefined,
          purchasedByEmail: gc.purchased_by_email || undefined,
          redeemed: gc.redeemed || false,
          redeemedBy: gc.redeemed_by || undefined,
          redeemedByName: gc.redeemed_by_name || undefined,
          redeemedAt: gc.redeemed_at || undefined,
          createdAt: gc.created_at,
        })));
      }

      // 7. Fetch Catering Requests
      const { data: dbCatering, error: catError } = await supabase.from('catering_requests').select('*').order('created_at', { ascending: false });
      if (catError && catError.message?.includes('does not exist')) {
        console.warn('Supabase Migration Notice: "catering_requests" table does not exist yet. Please execute supabase_migration_v2.sql in your Supabase SQL Editor.');
      } else if (dbCatering) {
        setCateringRequests(dbCatering.map(cr => ({
          id: cr.id,
          customerName: cr.customer_name,
          customerPhone: cr.customer_phone || undefined,
          customerEmail: cr.customer_email || undefined,
          guests: cr.guests,
          tier: cr.tier,
          serviceType: cr.service_type,
          total: Number(cr.total),
          status: cr.status || 'pending',
          notes: cr.notes || undefined,
          eventDate: cr.event_date || undefined,
          createdAt: cr.created_at,
        })));
      }
    };

    fetchDatabase();

    // --- Real-time Subscriptions ---
    const ordersSubscription = supabase
      .channel('orders-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        fetchDatabase(); // trigger full reload when order updates
      })
      .subscribe();

    const orderItemsSubscription = supabase
      .channel('order-items-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'order_items' }, () => {
        fetchDatabase(); // trigger reload when items are added to ensure correct counts
      })
      .subscribe();

    const resSubscription = supabase
      .channel('res-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reservations' }, () => {
        fetchDatabase();
      })
      .subscribe();

    const reviewsSubscription = supabase
      .channel('reviews-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reviews' }, () => {
        fetchDatabase();
      })
      .subscribe();

    const tablesSubscription = supabase
      .channel('tables-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'restaurant_tables' }, () => {
        fetchDatabase();
      })
      .subscribe();

    const menuSubscription = supabase
      .channel('menu-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'menu_items' }, () => {
        fetchDatabase();
      })
      .subscribe();

    const giftCardsSubscription = supabase
      .channel('gift-cards-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'gift_cards' }, () => {
        fetchDatabase();
      })
      .subscribe();

    const cateringSubscription = supabase
      .channel('catering-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'catering_requests' }, () => {
        fetchDatabase();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(ordersSubscription);
      supabase.removeChannel(orderItemsSubscription);
      supabase.removeChannel(resSubscription);
      supabase.removeChannel(reviewsSubscription);
      supabase.removeChannel(tablesSubscription);
      supabase.removeChannel(menuSubscription);
      supabase.removeChannel(giftCardsSubscription);
      supabase.removeChannel(cateringSubscription);
    };
  }, []);

  // Sync currentUser with Supabase Auth session on load & auth state changes
  useEffect(() => {
    if (!isSupabaseActive) return;

    const syncAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        let { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (profile) {
          const userObj: UserProfile = {
            id: session.user.id,
            name: profile.name || session.user.email?.split('@')[0] || 'User',
            phone: profile.phone || '',
            email: session.user.email || '',
            membership: profile.membership || 'bronze',
            loyaltyPoints: profile.loyalty_points || 0,
            lifetimeSpend: Number(profile.lifetime_spend || 0),
            role: profile.role || 'customer',
            walletBalance: Number(profile.wallet_balance || 0)
          };
          setCurrentUser(userObj);
          localStorage.setItem('restaurantOS_currentUser', JSON.stringify(userObj));
        }
      }
    };

    syncAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        let { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (profile) {
          const userObj: UserProfile = {
            id: session.user.id,
            name: profile.name || session.user.email?.split('@')[0] || 'User',
            phone: profile.phone || '',
            email: session.user.email || '',
            membership: profile.membership || 'bronze',
            loyaltyPoints: profile.loyalty_points || 0,
            lifetimeSpend: Number(profile.lifetime_spend || 0),
            role: profile.role || 'customer',
            walletBalance: Number(profile.wallet_balance || 0)
          };
          setCurrentUser(userObj);
          localStorage.setItem('restaurantOS_currentUser', JSON.stringify(userObj));
        }
      } else {
        setCurrentUser(null);
        localStorage.removeItem('restaurantOS_currentUser');
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Keep tables synced with orders (local fallback & real-time sync)
  useEffect(() => {
    setTables(prevTables => {
      return prevTables.map(t => {
        const activeOrder = orders.find(o => o.table === t.id && ['preparing', 'accepted', 'pending', 'ready'].includes(o.status));
        if (activeOrder) {
          return {
            ...t,
            status: activeOrder.status === 'ready' ? 'billing' : 'occupied',
            guests: activeOrder.items.length * 2,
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
    // Local state fallback update
    setOrders(prev => [order, ...prev]);

    if (!isSupabaseActive) return;

    try {
      // Validate customer UUID
      const isUUID = currentUser?.id && currentUser.id.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
      const customerId = isUUID ? currentUser.id : null;

      // Ensure profile row exists in the database
      if (customerId && currentUser) {
        const { data: existingProfile } = await supabase.from('profiles').select('id').eq('id', customerId).maybeSingle();
        if (!existingProfile) {
          console.log('Provisioning missing profile in addOrder:', customerId);
          await supabase.from('profiles').insert({
            id: customerId,
            name: currentUser.name,
            phone: currentUser.phone,
            email: currentUser.email,
            role: currentUser.role || 'customer',
            membership: currentUser.membership || 'bronze',
            loyalty_points: currentUser.loyaltyPoints || 100,
            lifetime_spend: currentUser.lifetimeSpend || 0
          });
        }
      }

      // 1. Insert Order Header record
      const { error: orderErr } = await supabase.from('orders').insert({
        id: order.id,
        order_number: order.orderNumber,
        customer_id: customerId,
        customer_name: order.customer.name,
        customer_phone: order.customer.phone,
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
        table_number: order.table,
        delivery_partner: order.deliveryPartner,
        notes: order.notes
      });

      if (orderErr) {
        console.error('Supabase Order insert error:', orderErr.message);
        return;
      }

      // 2. Insert OrderItems records
      for (const item of order.items) {
        const dbMenuItemId = item.menuItemId || menuItems.find(mi => mi.name.toLowerCase() === item.name.toLowerCase())?.id || null;
        await supabase.from('order_items').insert({
          order_id: order.id,
          menu_item_id: dbMenuItemId,
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          modifiers: item.modifiers || [],
          notes: item.notes || ''
        });
      }
    } catch (e) {
      console.error('Failed to sync order to Supabase', e);
    }
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus, chef?: string, waiter?: string) => {
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        return {
          ...o,
          status,
          ...(chef && { chef }),
          ...(waiter && { waiter }),
          updatedAt: new Date().toISOString(),
        };
      }
      return o;
    }));

    if (!isSupabaseActive) return;

    try {
      const { error } = await supabase
        .from('orders')
        .update({
          status,
          ...(chef && { chef }),
          ...(waiter && { waiter }),
          updated_at: new Date().toISOString()
        })
        .eq('id', orderId);
      
      if (error) {
        console.error('Supabase Order update error:', error.message, error.details, error.hint);
      }
    } catch (e) {
      console.error('Failed to update order status on Supabase', e);
    }
  };

  const addReservation = async (res: Omit<Reservation, 'id' | 'status' | 'isVIP'>) => {
    const isVIP = userProfile.membership === 'platinum' || userProfile.membership === 'diamond';
    const generateUUID = () => {
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
      });
    };
    const resId = generateUUID();
    const newRes: Reservation = {
      ...res,
      id: resId,
      status: 'upcoming',
      isVIP,
    };
    setReservations(prev => [newRes, ...prev]);

    if (!isSupabaseActive) return;

    try {
      const isUUID = currentUser?.id && currentUser.id.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
      const customerId = isUUID ? currentUser.id : null;

      await supabase.from('reservations').insert({
        id: resId,
        customer_id: customerId,
        customer_name: res.customer.name,
        customer_phone: res.customer.phone,
        date: res.date,
        time: res.time,
        guests: res.guests,
        table_number: res.table,
        status: 'upcoming',
        is_vip: isVIP,
        notes: res.notes,
        source: res.source,
        window_preference: res.windowPreference || false,
        outdoor_seating: res.outdoorSeating || false
      });
    } catch (e) {
      console.error('Failed to insert reservation into Supabase', e);
    }
  };

  const updateReservationStatus = async (resId: string, status: Reservation['status']) => {
    setReservations(prev => prev.map(r => r.id === resId ? { ...r, status } : r));

    if (!isSupabaseActive) return;

    try {
      await supabase
        .from('reservations')
        .update({ status })
        .eq('id', resId);
    } catch (e) {
      console.error('Failed to update reservation status on Supabase', e);
    }
  };

  const addReview = async (review: Omit<Review, 'id' | 'time' | 'sentiment'>) => {
    const sentiment = review.rating >= 4 ? 'positive' : review.rating <= 2 ? 'negative' : 'neutral';
    const generateUUID = () => {
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
      });
    };
    const reviewId = generateUUID();
    const newReview: Review = {
      ...review,
      id: reviewId,
      time: 'Just now',
      sentiment,
    };
    setReviews(prev => [newReview, ...prev]);

    if (!isSupabaseActive) return;

    try {
      const isUUID = currentUser?.id && currentUser.id.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
      const customerId = isUUID ? currentUser.id : null;

      await supabase.from('reviews').insert({
        id: reviewId,
        customer_id: customerId,
        customer_name: review.customerName,
        rating: review.rating,
        comment: review.comment,
        sentiment,
        source: review.source || 'Website'
      });
    } catch (e) {
      console.error('Failed to add review to Supabase', e);
    }
  };

  const replyToReview = async (reviewId: string, replyText: string) => {
    setReviews(prev => prev.map(r => r.id === reviewId ? { ...r, reply: replyText } : r));

    if (!isSupabaseActive) return;

    try {
      await supabase
        .from('reviews')
        .update({ reply: replyText })
        .eq('id', reviewId);
    } catch (e) {
      console.error('Failed to save review reply on Supabase', e);
    }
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

  const updateUserProfile = async (profile: Partial<UserProfile>) => {
    if (!currentUser) return;
    const updated = { ...currentUser, ...profile };
    setCurrentUser(updated);
    localStorage.setItem('restaurantOS_currentUser', JSON.stringify(updated));

    const savedUsers = localStorage.getItem('restaurantOS_users');
    if (savedUsers) {
      const usersList: UserProfile[] = JSON.parse(savedUsers);
      const updatedList = usersList.map(u => u.email === currentUser.email ? { ...u, ...profile } : u);
      localStorage.setItem('restaurantOS_users', JSON.stringify(updatedList));
    }

    if (isSupabaseActive && currentUser.id) {
      try {
        const updates: any = {};
        if (profile.name !== undefined) updates.name = profile.name;
        if (profile.phone !== undefined) updates.phone = profile.phone;
        if (profile.membership !== undefined) updates.membership = profile.membership;
        if (profile.loyaltyPoints !== undefined) updates.loyalty_points = profile.loyaltyPoints;
        if (profile.lifetimeSpend !== undefined) updates.lifetime_spend = profile.lifetimeSpend;
        if (profile.walletBalance !== undefined) updates.wallet_balance = profile.walletBalance;

        if (Object.keys(updates).length > 0) {
          await supabase.from('profiles').update(updates).eq('id', currentUser.id);
        }
      } catch (e) {
        console.error('Failed to sync profile update to Supabase:', e);
      }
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
    // Normalize demo passwords to satisfy Supabase 6-character minimum
    const safePassword = password === '123' ? '123456' : password;

    if (isSupabaseActive) {
      let email = usernameOrEmail;
      if (!email.includes('@')) {
        email = `${usernameOrEmail.toLowerCase()}@restaurantos.com`;
      }
      
      let { data, error } = await supabase.auth.signInWithPassword({
        email,
        password: safePassword
      });

      // Auto-signup fallback helper for demo developer accounts
      if (error) {
        console.warn('Login failed, attempting auto-signup fallback for demo account...', error.message);
        const demoEmails = [
          'admin@restaurantos.com',
          'customer@restaurantos.com',
          'manager@restaurantos.com',
          'kitchen@restaurantos.com',
          'cashier@restaurantos.com',
          'waiter@restaurantos.com'
        ];
        const isDemo = demoEmails.includes(email.toLowerCase());
        const isDemoPassword = password === '123' || password === '123456';
        
        if (isDemo && isDemoPassword) {
          let name = 'Demo User';
          let role: 'admin' | 'customer' | 'manager' | 'kitchen_staff' | 'cashier' | 'waiter' = 'customer';

          if (email.toLowerCase().startsWith('admin')) {
            name = 'Admin Manager';
            role = 'admin';
          } else if (email.toLowerCase().startsWith('manager')) {
            name = 'Outlet Manager';
            role = 'manager';
          } else if (email.toLowerCase().startsWith('kitchen')) {
            name = 'Head Chef';
            role = 'kitchen_staff';
          } else if (email.toLowerCase().startsWith('cashier')) {
            name = 'Demo Cashier';
            role = 'cashier';
          } else if (email.toLowerCase().startsWith('waiter')) {
            name = 'Demo Waiter';
            role = 'waiter';
          } else if (email.toLowerCase().startsWith('customer')) {
            name = 'Demo Customer';
            role = 'customer';
          }

          // Attempt backup signup
          const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
            email,
            password: safePassword,
            options: {
              data: {
                name,
                phone: '+91 98765 00000',
                role
              }
            }
          });

          if (!signUpErr && signUpData?.user) {
            // Seed the profile record in the database
            await supabase.from('profiles').upsert({
              id: signUpData.user.id,
              name,
              phone: '+91 98765 00000',
              email,
              role,
              membership: 'bronze',
              loyalty_points: 100,
              lifetime_spend: 0
            });

            console.log('Demo account auto-signup succeeded, re-attempting sign in...');
            const { data: retryData, error: retryErr } = await supabase.auth.signInWithPassword({
              email,
              password: safePassword
            });
            data = retryData;
            error = retryErr;
          }
        }
      }

      if (error) {
        console.error('Supabase Auth error:', error.message);
        return false;
      }

      if (data?.user) {
        let { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .single();

        let fallbackRole: 'admin' | 'customer' | 'manager' | 'kitchen_staff' | 'cashier' | 'waiter' = 'customer';
        if (email.toLowerCase().startsWith('admin')) fallbackRole = 'admin';
        else if (email.toLowerCase().startsWith('manager')) fallbackRole = 'manager';
        else if (email.toLowerCase().startsWith('kitchen')) fallbackRole = 'kitchen_staff';
        else if (email.toLowerCase().startsWith('cashier')) fallbackRole = 'cashier';
        else if (email.toLowerCase().startsWith('waiter')) fallbackRole = 'waiter';

        // Provision missing profile record in the database if it doesn't exist
        if (!profile) {
          const name = email.toLowerCase().startsWith('admin') ? 'Admin Manager' : 
                       email.toLowerCase().startsWith('manager') ? 'Outlet Manager' : 
                       email.toLowerCase().startsWith('kitchen') ? 'Head Chef' : 
                       email.toLowerCase().startsWith('cashier') ? 'Demo Cashier' : 
                       email.toLowerCase().startsWith('waiter') ? 'Demo Waiter' : 'Demo Customer';

          const { data: newProfile, error: profileErr } = await supabase.from('profiles').upsert({
            id: data.user.id,
            name,
            phone: '+91 98765 00000',
            email,
            role: fallbackRole,
            membership: 'bronze',
            loyalty_points: 100,
            lifetime_spend: 0
          }).select().single();

          if (!profileErr && newProfile) {
            profile = newProfile;
          }
        }

        const userObj: UserProfile = {
          id: data.user.id,
          name: profile?.name || (
            email.toLowerCase().startsWith('admin') ? 'Admin Manager' : 
            email.toLowerCase().startsWith('manager') ? 'Outlet Manager' : 
            email.toLowerCase().startsWith('kitchen') ? 'Head Chef' : 
            email.toLowerCase().startsWith('cashier') ? 'Demo Cashier' : 
            email.toLowerCase().startsWith('waiter') ? 'Demo Waiter' : 'Demo Customer'
          ),
          phone: profile?.phone || '+91 98765 00000',
          email: data.user.email || '',
          membership: (profile?.membership as any) || 'bronze',
          loyaltyPoints: profile?.loyalty_points || 0,
          lifetimeSpend: Number(profile?.lifetime_spend || 0),
          walletBalance: Number(profile?.wallet_balance || 0),
          role: (profile?.role as any) || fallbackRole
        };

        setCurrentUser(userObj);
        localStorage.setItem('restaurantOS_currentUser', JSON.stringify(userObj));
        return true;
      }
      return false;
    }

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

  const logout = async () => {
    if (isSupabaseActive) {
      await supabase.auth.signOut();
    }
    setCurrentUser(null);
    localStorage.removeItem('restaurantOS_currentUser');
  };

  const signup = async (name: string, email: string, phone: string, password: string, role: 'admin' | 'customer' | 'manager' | 'kitchen_staff' | 'cashier' | 'waiter' = 'customer') => {
    // Normalize demo passwords to satisfy Supabase 6-character minimum
    const safePassword = password === '123' ? '123456' : password;

    if (isSupabaseActive) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password: safePassword,
        options: {
          data: {
            name,
            phone,
            role
          }
        }
      });

      if (error) {
        console.error('Supabase Auth Sign Up error:', error.message);
        alert(`Sign Up failed: ${error.message}`);
        return;
      }

      if (data?.user) {
        const userObj: UserProfile = {
          id: data.user.id,
          name,
          phone,
          email,
          membership: 'bronze',
          loyaltyPoints: 100,
          lifetimeSpend: 0,
          role,
          walletBalance: 0
        };

        // Seed the profile record in the database
        await supabase.from('profiles').upsert({
          id: data.user.id,
          name,
          phone,
          email,
          role,
          membership: 'bronze',
          loyalty_points: 100,
          lifetime_spend: 0,
          wallet_balance: 0
        });

        setCurrentUser(userObj);
        localStorage.setItem('restaurantOS_currentUser', JSON.stringify(userObj));
      }
      return;
    }

    const newUser: UserProfile = {
      id: `USR00${Date.now().toString().slice(-4)}`,
      name,
      email,
      phone,
      membership: 'bronze',
      loyaltyPoints: 100,
      lifetimeSpend: 0,
      walletBalance: 0,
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

  // --- Gift Card Functions ---
  const generateGiftCardCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const seg = () => Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    return `GC-${seg()}-${seg()}`;
  };

  const purchaseGiftCard = async (amount: number, design: string, recipientName: string, recipientEmail: string, note: string): Promise<string | null> => {
    const code = generateGiftCardCode();
    const isUUID = currentUser?.id && currentUser.id.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
    const purchaserId = isUUID ? currentUser!.id : null;

    const newGC: GiftCard = {
      id: `gc-${Date.now()}`,
      code,
      amount,
      design,
      recipientName,
      recipientEmail,
      note,
      purchasedBy: purchaserId || undefined,
      purchasedByName: currentUser?.name,
      purchasedByEmail: currentUser?.email,
      redeemed: false,
      createdAt: new Date().toISOString(),
    };
    setGiftCards(prev => [newGC, ...prev]);

    if (isSupabaseActive) {
      try {
        await supabase.from('gift_cards').insert({
          code,
          amount,
          design,
          recipient_name: recipientName,
          recipient_email: recipientEmail,
          note,
          purchased_by: purchaserId,
          purchased_by_name: currentUser?.name || 'Guest',
          purchased_by_email: currentUser?.email || '',
        });
      } catch (e) {
        console.error('Failed to insert gift card', e);
      }
    }
    return code;
  };

  const redeemGiftCard = async (code: string): Promise<{ success: boolean; amount?: number; error?: string }> => {
    const card = giftCards.find(gc => gc.code === code);
    if (!card) return { success: false, error: 'Gift card not found. Please check the code.' };
    if (card.redeemed) return { success: false, error: 'This gift card has already been redeemed.' };

    // Update locally
    setGiftCards(prev => prev.map(gc => gc.code === code ? { ...gc, redeemed: true, redeemedByName: currentUser?.name, redeemedAt: new Date().toISOString() } : gc));

    if (isSupabaseActive) {
      try {
        const isUUID = currentUser?.id && currentUser.id.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
        await supabase.from('gift_cards').update({
          redeemed: true,
          redeemed_by: isUUID ? currentUser!.id : null,
          redeemed_by_name: currentUser?.name || 'Guest',
          redeemed_at: new Date().toISOString(),
        }).eq('code', code);
      } catch (e) {
        console.error('Failed to redeem gift card', e);
      }
    }
    return { success: true, amount: card.amount };
  };

  // --- Catering Request Function ---
  const submitCateringRequest = async (req: Omit<CateringRequest, 'id' | 'status' | 'createdAt'>) => {
    const newReq: CateringRequest = {
      ...req,
      id: `CAT-${Date.now()}`,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    setCateringRequests(prev => [newReq, ...prev]);

    if (!isSupabaseActive) return;

    try {
      const isUUID = currentUser?.id && currentUser.id.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
      await supabase.from('catering_requests').insert({
        customer_id: isUUID ? currentUser!.id : null,
        customer_name: req.customerName,
        customer_phone: req.customerPhone || '',
        customer_email: req.customerEmail || '',
        guests: req.guests,
        tier: req.tier,
        service_type: req.serviceType,
        total: req.total,
        notes: req.notes || '',
        event_date: req.eventDate || '',
      });
    } catch (e) {
      console.error('Failed to submit catering request', e);
    }
  };

  const addWalletFunds = async (amount: number) => {
    if (!currentUser) return;
    const newBalance = (currentUser.walletBalance || 0) + amount;
    await updateUserProfile({
      walletBalance: newBalance
    });
  };

  const redeemGiftCardToWallet = async (code: string): Promise<{ success: boolean; amount?: number; error?: string }> => {
    const res = await redeemGiftCard(code);
    if (res.success && res.amount) {
      await addWalletFunds(res.amount);
      return { success: true, amount: res.amount };
    }
    return res;
  };

  return (
    <AppContext.Provider value={{
      orders, reservations, reviews, tables, menuItems, cart, giftCards, cateringRequests, userProfile, currentUser,
      addOrder, updateOrderStatus, addReservation, updateReservationStatus,
      addReview, replyToReview, addToCart, removeFromCart, updateCartQty, clearCart,
      updateUserProfile, addLoyaltyPoints, purchaseGiftCard, redeemGiftCard, submitCateringRequest,
      addWalletFunds, redeemGiftCardToWallet,
      login, logout, signup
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
