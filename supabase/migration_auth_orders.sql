-- Hamper World — Customer Auth, Profiles, Auto-Confirm & Orders Migration
-- Paste and run in Supabase Dashboard -> SQL Editor -> New Query -> Run

-- 1. Profiles table linked to Supabase Auth users
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL DEFAULT '',
    phone TEXT NOT NULL DEFAULT '',
    address_line TEXT NOT NULL DEFAULT '',
    city TEXT NOT NULL DEFAULT '',
    state TEXT NOT NULL DEFAULT 'Kerala',
    pincode TEXT NOT NULL DEFAULT '',
    role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
    must_change_password BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Admin helper function
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.profiles
        WHERE id = auth.uid()
          AND role = 'admin'
    );
$$;

-- 3. Auto-create profile on signup and promote store admin email
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    assigned_role TEXT := 'customer';
    needs_pw_change BOOLEAN := COALESCE((NEW.raw_user_meta_data ->> 'must_change_password')::BOOLEAN, FALSE);
BEGIN
    IF LOWER(COALESCE(NEW.email, '')) = 'benzydutyfreeshop@gmail.com' THEN
        assigned_role := 'admin';
    END IF;

    INSERT INTO public.profiles (
        id,
        email,
        full_name,
        phone,
        address_line,
        city,
        state,
        pincode,
        role,
        must_change_password
    )
    VALUES (
        NEW.id,
        LOWER(COALESCE(NEW.email, '')),
        COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
        COALESCE(NEW.raw_user_meta_data ->> 'phone', ''),
        COALESCE(NEW.raw_user_meta_data ->> 'address_line', ''),
        COALESCE(NEW.raw_user_meta_data ->> 'city', ''),
        COALESCE(NULLIF(NEW.raw_user_meta_data ->> 'state', ''), 'Kerala'),
        COALESCE(NEW.raw_user_meta_data ->> 'pincode', ''),
        assigned_role,
        needs_pw_change
    )
    ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email,
        full_name = CASE WHEN EXCLUDED.full_name <> '' THEN EXCLUDED.full_name ELSE public.profiles.full_name END,
        phone = CASE WHEN EXCLUDED.phone <> '' THEN EXCLUDED.phone ELSE public.profiles.phone END,
        address_line = CASE WHEN EXCLUDED.address_line <> '' THEN EXCLUDED.address_line ELSE public.profiles.address_line END,
        city = CASE WHEN EXCLUDED.city <> '' THEN EXCLUDED.city ELSE public.profiles.city END,
        state = CASE WHEN EXCLUDED.state <> '' THEN EXCLUDED.state ELSE public.profiles.state END,
        pincode = CASE WHEN EXCLUDED.pincode <> '' THEN EXCLUDED.pincode ELSE public.profiles.pincode END,
        role = CASE WHEN LOWER(EXCLUDED.email) = 'benzydutyfreeshop@gmail.com' THEN 'admin' ELSE public.profiles.role END,
        updated_at = NOW();

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 4. Auto-confirm users on signup (no email verification barrier)
CREATE OR REPLACE FUNCTION public.auto_confirm_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
    NEW.email_confirmed_at := COALESCE(NEW.email_confirmed_at, NOW());
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_auto_confirm ON auth.users;
CREATE TRIGGER on_auth_user_auto_confirm
    BEFORE INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.auto_confirm_new_user();

UPDATE auth.users
SET email_confirmed_at = COALESCE(email_confirmed_at, NOW())
WHERE email_confirmed_at IS NULL;

-- Backfill profiles for any existing auth users
INSERT INTO public.profiles (id, email, full_name, phone, role)
SELECT
    u.id,
    LOWER(COALESCE(u.email, '')),
    COALESCE(u.raw_user_meta_data ->> 'full_name', ''),
    COALESCE(u.raw_user_meta_data ->> 'phone', ''),
    CASE WHEN LOWER(COALESCE(u.email, '')) = 'benzydutyfreeshop@gmail.com' THEN 'admin' ELSE 'customer' END
FROM auth.users u
ON CONFLICT (id) DO UPDATE
SET role = CASE WHEN LOWER(public.profiles.email) = 'benzydutyfreeshop@gmail.com' THEN 'admin' ELSE public.profiles.role END;

-- 5. Orders & Event Rental Bookings table
CREATE TABLE IF NOT EXISTS public.orders (
    id TEXT PRIMARY KEY,
    order_number TEXT UNIQUE NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    customer_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT DEFAULT '',
    address_line TEXT NOT NULL DEFAULT '',
    city TEXT NOT NULL DEFAULT '',
    state TEXT NOT NULL DEFAULT 'Kerala',
    pincode TEXT NOT NULL DEFAULT '',
    notes TEXT DEFAULT '',
    items JSONB NOT NULL DEFAULT '[]'::jsonb,
    total_inr NUMERIC NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'Confirmed' CHECK (status IN ('Confirmed', 'Packed', 'Dispatched', 'Delivered')),
    payment_method TEXT NOT NULL DEFAULT 'WHATSAPP_ORDER',
    payment_status TEXT NOT NULL DEFAULT 'PENDING' CHECK (payment_status IN ('PENDING', 'PAID')),
    courier_name TEXT DEFAULT '',
    tracking_number TEXT DEFAULT '',
    tracking_url TEXT DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_user_id ON public.orders (user_id);
CREATE INDEX IF NOT EXISTS idx_orders_email ON public.orders (LOWER(email));

-- 6. Row Level Security Policies
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Read own profile or admin" ON public.profiles;
CREATE POLICY "Read own profile or admin" ON public.profiles
    FOR SELECT USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Update own profile safely" ON public.profiles;
CREATE POLICY "Update own profile safely" ON public.profiles
    FOR UPDATE USING (auth.uid() = id)
    WITH CHECK (
        auth.uid() = id
        AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
    );

DROP POLICY IF EXISTS "Create orders" ON public.orders;
CREATE POLICY "Create orders" ON public.orders
    FOR INSERT WITH CHECK (user_id IS NULL OR auth.uid() = user_id);

DROP POLICY IF EXISTS "Read own orders or admin" ON public.orders;
CREATE POLICY "Read own orders or admin" ON public.orders
    FOR SELECT USING (
        auth.uid() = user_id
        OR (
            email IS NOT NULL
            AND email <> ''
            AND LOWER(email) = LOWER(COALESCE(auth.jwt() ->> 'email', ''))
        )
        OR public.is_admin()
    );

DROP POLICY IF EXISTS "Admin update orders" ON public.orders;
CREATE POLICY "Admin update orders" ON public.orders
    FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT INSERT ON public.orders TO anon, authenticated;
GRANT SELECT, UPDATE ON public.orders TO authenticated;
