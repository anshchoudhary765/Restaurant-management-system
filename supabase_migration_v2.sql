-- =========================================================================
-- RestaurantOS Consolidated SQL Migration — Run this in your Supabase SQL Editor
-- =========================================================================

-- 1. GIFT CARDS TABLE
CREATE TABLE IF NOT EXISTS public.gift_cards (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  code text UNIQUE NOT NULL,
  amount numeric(10,2) NOT NULL,
  design text DEFAULT 'classic',
  recipient_name text,
  recipient_email text,
  note text,
  purchased_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  purchased_by_name text,
  purchased_by_email text,
  redeemed boolean DEFAULT false,
  redeemed_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  redeemed_by_name text,
  redeemed_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now()
);

-- RLS for Gift Cards
ALTER TABLE public.gift_cards ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow read gift_cards" ON public.gift_cards;
CREATE POLICY "Allow read gift_cards" ON public.gift_cards FOR SELECT USING (true);
DROP POLICY IF EXISTS "Allow insert gift_cards" ON public.gift_cards;
CREATE POLICY "Allow insert gift_cards" ON public.gift_cards FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Allow update gift_cards" ON public.gift_cards;
CREATE POLICY "Allow update gift_cards" ON public.gift_cards FOR UPDATE USING (true);


-- 2. CATERING REQUESTS TABLE
CREATE TABLE IF NOT EXISTS public.catering_requests (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  customer_name text NOT NULL,
  customer_phone text,
  customer_email text,
  guests integer NOT NULL,
  tier text NOT NULL,
  service_type text NOT NULL,
  total numeric(10,2) NOT NULL,
  status text DEFAULT 'pending',
  notes text,
  event_date text,
  created_at timestamp with time zone DEFAULT now()
);

-- RLS for Catering Requests
ALTER TABLE public.catering_requests ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all catering_requests" ON public.catering_requests;
CREATE POLICY "Allow all catering_requests" ON public.catering_requests FOR ALL USING (true);


-- 3. REVIEWS TABLE CUSTOMER_ID ADDITION
ALTER TABLE public.reviews
  ADD COLUMN IF NOT EXISTS customer_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL;


-- 4. RESERVATIONS TABLE DEFAULT ID GENERATOR
ALTER TABLE public.reservations
  ALTER COLUMN id SET DEFAULT gen_random_uuid();


-- 5. PROFILES TABLE WALLET_BALANCE ADDITION
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS wallet_balance numeric(10,2) DEFAULT 0.00;


-- 6. ENABLE REAL-TIME REPLICATION FOR ALL TABLES
BEGIN;
  DROP PUBLICATION IF EXISTS supabase_realtime;
  CREATE PUBLICATION supabase_realtime FOR ALL TABLES;
COMMIT;
