-- Hamper World — Supabase Database & Storage Setup
-- Paste this entire file into Supabase Dashboard -> SQL Editor -> New Query -> Run

-- 1. Products & Event Rentals table
CREATE TABLE IF NOT EXISTS public.products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    image_url TEXT NOT NULL DEFAULT '/images/products/acrylic/1.png',
    item_type TEXT NOT NULL DEFAULT 'shop',
    main_category TEXT NOT NULL DEFAULT 'hampers',
    occasions JSONB NOT NULL DEFAULT '[]'::jsonb,
    collection_tag TEXT DEFAULT '',
    event_tags JSONB NOT NULL DEFAULT '[]'::jsonb,
    valentine_category TEXT DEFAULT '',
    notes JSONB NOT NULL DEFAULT '{"top":"","heart":"","base":""}'::jsonb,
    variants JSONB NOT NULL DEFAULT '[]'::jsonb,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Store Configuration table (categories, occasions, workshop, stories)
CREATE TABLE IF NOT EXISTS public.store_config (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Seasonal Promo Events table
CREATE TABLE IF NOT EXISTS public.events (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT FALSE,
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    primary_color TEXT NOT NULL DEFAULT '#8A6619',
    accent_color TEXT NOT NULL DEFAULT '#C59B27',
    light_bg TEXT NOT NULL DEFAULT '#FFFFFF',
    banner_bg TEXT DEFAULT '',
    banner_text TEXT NOT NULL DEFAULT '',
    banner_link TEXT DEFAULT '/collection/all',
    banner_dismissible BOOLEAN NOT NULL DEFAULT TRUE,
    discount_percent INTEGER NOT NULL DEFAULT 0,
    hero_headline TEXT DEFAULT '',
    hero_tagline TEXT DEFAULT '',
    hero_image TEXT DEFAULT '',
    featured_products JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Enable Row Level Security (public read, server service_role writes)
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read products" ON public.products;
CREATE POLICY "Public read products" ON public.products FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read store_config" ON public.store_config;
CREATE POLICY "Public read store_config" ON public.store_config FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read events" ON public.events;
CREATE POLICY "Public read events" ON public.events FOR SELECT USING (true);

-- 5. Public Storage Bucket for Product, Rental, and Story Images
INSERT INTO storage.buckets (id, name, public)
VALUES ('store-media', 'store-media', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Public read store-media" ON storage.objects;
CREATE POLICY "Public read store-media"
ON storage.objects FOR SELECT
USING (bucket_id = 'store-media');
