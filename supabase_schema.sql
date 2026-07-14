-- =========================================================================
-- RestaurantOS Database Schema & Policies Migration Script
-- =========================================================================

-- OPTIONAL: Clean up existing tables to avoid conflicts
-- DROP TABLE IF EXISTS public.order_items CASCADE;
-- DROP TABLE IF EXISTS public.orders CASCADE;

-- 1. PROFILES TABLE (Linked with Auth Users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  name text,
  phone text,
  email text,
  membership text DEFAULT 'bronze' CHECK (membership IN ('bronze', 'silver', 'gold', 'platinum', 'diamond')),
  loyalty_points integer DEFAULT 0,
  lifetime_spend numeric(10, 2) DEFAULT 0.00,
  role text DEFAULT 'customer' CHECK (role IN ('admin', 'customer', 'manager', 'kitchen_staff')),
  avatar_url text,
  created_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public read access to profiles" ON public.profiles;
CREATE POLICY "Allow public read access to profiles" ON public.profiles FOR SELECT USING (true);
DROP POLICY IF EXISTS "Allow users to update own profile" ON public.profiles;
CREATE POLICY "Allow users to update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
DROP POLICY IF EXISTS "Allow users to insert own profile" ON public.profiles;
CREATE POLICY "Allow users to insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- 2. MENU ITEMS TABLE
CREATE TABLE IF NOT EXISTS public.menu_items (
  id text PRIMARY KEY,
  name text NOT NULL,
  category text NOT NULL,
  price numeric(10, 2) NOT NULL,
  discount_price numeric(10, 2),
  image_url text,
  description text,
  prep_time integer DEFAULT 15,
  calories integer DEFAULT 0,
  is_veg boolean DEFAULT false,
  in_stock boolean DEFAULT true,
  available boolean DEFAULT true,
  rating numeric(3, 2) DEFAULT 5.00,
  total_orders integer DEFAULT 0,
  tags text[] DEFAULT '{}',
  badges text[] DEFAULT '{}',
  variants jsonb DEFAULT '[]',
  add_ons jsonb DEFAULT '[]',
  created_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on menu_items
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public read access to menu_items" ON public.menu_items;
CREATE POLICY "Allow public read access to menu_items" ON public.menu_items FOR SELECT USING (true);
DROP POLICY IF EXISTS "Allow admins to modify menu_items" ON public.menu_items;
CREATE POLICY "Allow admins to modify menu_items" ON public.menu_items FOR ALL USING (true);

-- 3. RESTAURANT TABLES TABLE
CREATE TABLE IF NOT EXISTS public.restaurant_tables (
  id integer PRIMARY KEY,
  seats integer NOT NULL,
  shape text NOT NULL,
  status text NOT NULL,
  x_pos numeric NOT NULL,
  y_pos numeric NOT NULL,
  guests integer,
  server text,
  current_order text,
  duration text,
  bill_amount numeric(10, 2),
  updated_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on restaurant_tables
ALTER TABLE public.restaurant_tables ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public read access to restaurant_tables" ON public.restaurant_tables;
CREATE POLICY "Allow public read access to restaurant_tables" ON public.restaurant_tables FOR SELECT USING (true);
DROP POLICY IF EXISTS "Allow modifications on restaurant_tables" ON public.restaurant_tables;
CREATE POLICY "Allow modifications on restaurant_tables" ON public.restaurant_tables FOR ALL USING (true);

-- 4. ORDERS TABLE
CREATE TABLE IF NOT EXISTS public.orders (
  id text PRIMARY KEY,
  order_number text NOT NULL,
  customer_name text NOT NULL,
  customer_phone text,
  customer_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  order_type text NOT NULL,
  status text NOT NULL,
  priority text DEFAULT 'normal',
  payment_status text NOT NULL,
  payment_method text,
  total numeric(10, 2) NOT NULL,
  tax numeric(10, 2) NOT NULL,
  discount numeric(10, 2) DEFAULT 0.00,
  estimated_time integer DEFAULT 25,
  chef text,
  waiter text,
  table_number integer REFERENCES public.restaurant_tables(id) ON DELETE SET NULL,
  delivery_partner text,
  notes text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on orders
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow read access to orders" ON public.orders;
CREATE POLICY "Allow read access to orders" ON public.orders FOR SELECT USING (true);
DROP POLICY IF EXISTS "Allow insert orders" ON public.orders;
CREATE POLICY "Allow insert orders" ON public.orders FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Allow update orders" ON public.orders;
CREATE POLICY "Allow update orders" ON public.orders FOR UPDATE USING (true) WITH CHECK (true);

-- 5. ORDER ITEMS TABLE
CREATE TABLE IF NOT EXISTS public.order_items (
  id bigserial PRIMARY KEY,
  order_id text REFERENCES public.orders(id) ON DELETE CASCADE,
  menu_item_id text,
  name text NOT NULL,
  quantity integer NOT NULL,
  price numeric(10, 2) NOT NULL,
  modifiers text[] DEFAULT '{}',
  notes text,
  created_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on order_items
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow read access to order_items" ON public.order_items;
CREATE POLICY "Allow read access to order_items" ON public.order_items FOR SELECT USING (true);
DROP POLICY IF EXISTS "Allow insert order_items" ON public.order_items;
CREATE POLICY "Allow insert order_items" ON public.order_items FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Allow update order_items" ON public.order_items;
CREATE POLICY "Allow update order_items" ON public.order_items FOR UPDATE USING (true) WITH CHECK (true);

-- 6. RESERVATIONS TABLE
CREATE TABLE IF NOT EXISTS public.reservations (
  id text PRIMARY KEY,
  customer_name text NOT NULL,
  customer_phone text NOT NULL,
  date text NOT NULL,
  time text NOT NULL,
  guests integer NOT NULL,
  table_number integer REFERENCES public.restaurant_tables(id) ON DELETE SET NULL,
  status text NOT NULL,
  is_vip boolean DEFAULT false,
  notes text,
  source text DEFAULT 'Website',
  window_preference boolean DEFAULT false,
  outdoor_seating boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on reservations
ALTER TABLE public.reservations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow read access to reservations" ON public.reservations;
CREATE POLICY "Allow read access to reservations" ON public.reservations FOR SELECT USING (true);
DROP POLICY IF EXISTS "Allow insert reservations" ON public.reservations;
CREATE POLICY "Allow insert reservations" ON public.reservations FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Allow update reservations" ON public.reservations;
CREATE POLICY "Allow update reservations" ON public.reservations FOR UPDATE USING (true) WITH CHECK (true);

-- 7. REVIEWS TABLE
CREATE TABLE IF NOT EXISTS public.reviews (
  id text PRIMARY KEY,
  customer_name text NOT NULL,
  rating integer CHECK (rating BETWEEN 1 AND 5),
  comment text,
  sentiment text DEFAULT 'neutral',
  source text DEFAULT 'Website',
  reply text,
  created_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on reviews
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow read access to reviews" ON public.reviews;
CREATE POLICY "Allow read access to reviews" ON public.reviews FOR SELECT USING (true);
DROP POLICY IF EXISTS "Allow insert reviews" ON public.reviews;
CREATE POLICY "Allow insert reviews" ON public.reviews FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Allow update reviews" ON public.reviews;
CREATE POLICY "Allow update reviews" ON public.reviews FOR UPDATE USING (true) WITH CHECK (true);

-- =========================================================================
-- 8. ACTIVATE REAL-TIME REPLICATION FOR ALL THE TABLES
-- =========================================================================
BEGIN;
  DROP PUBLICATION IF EXISTS supabase_realtime;
  CREATE PUBLICATION supabase_realtime FOR ALL TABLES;
COMMIT;
