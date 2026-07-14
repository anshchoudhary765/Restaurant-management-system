-- SQL Script to fix Row-Level Security (RLS) policies and triggers for the profiles table in Supabase.
-- Copy and run this script in your Supabase project's SQL Editor (https://supabase.com/dashboard/project/_/sql).

-- 0. Update check constraint on profiles.role column to permit the new cashier, waiter, and manager roles
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_role_check CHECK (role IN ('admin', 'customer', 'manager', 'kitchen_staff', 'cashier', 'waiter'));

-- 1. Correct the handle_new_user database trigger function
-- This ensures that when a new user signs up, the trigger function reads the 'role' 
-- passed from auth metadata instead of hardcoding 'customer', and handles updates on conflict.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email, phone, role, membership, loyalty_points, lifetime_spend)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.email,
    COALESCE(new.raw_user_meta_data->>'phone', ''),
    COALESCE(new.raw_user_meta_data->>'role', 'customer'),
    'bronze',
    100,
    0
  )
  ON CONFLICT (id) DO UPDATE
  SET 
    name = EXCLUDED.name,
    email = EXCLUDED.email,
    phone = EXCLUDED.phone,
    role = COALESCE(EXCLUDED.role, profiles.role);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Configure Row-Level Security (RLS) policies for the profiles table
-- Enables RLS and ensures that public reading is allowed, and profiles can be inserted/updated.
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Clear any existing conflicting policies
DROP POLICY IF EXISTS "Allow public read access" ON public.profiles;
DROP POLICY IF EXISTS "Allow authenticated read access" ON public.profiles;
DROP POLICY IF EXISTS "Allow users to update their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Allow users to insert their own profile" ON public.profiles;

-- Create clean, operational policies
CREATE POLICY "Allow public read access" ON public.profiles
  FOR SELECT USING (true);

CREATE POLICY "Allow users to update their own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Allow users to insert their own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);
