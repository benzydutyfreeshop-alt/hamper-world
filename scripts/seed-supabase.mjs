import fs from 'node:fs/promises';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

// Load .env.local manually so no extra dotenv dependency is needed
async function loadEnvLocal() {
    try {
        const raw = await fs.readFile(path.join(process.cwd(), '.env.local'), 'utf8');
        for (const line of raw.split(/\r?\n/)) {
            const trimmed = line.trim();
            if (!trimmed || trimmed.startsWith('#')) continue;
            const eq = trimmed.indexOf('=');
            if (eq === -1) continue;
            const key = trimmed.slice(0, eq).trim();
            const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
            if (!process.env[key]) process.env[key] = val;
        }
    } catch {
        // Ignore if .env.local does not exist
    }
}

await loadEnvLocal();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
    console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local');
    process.exit(1);
}

const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });

async function main() {
    const dataDir = path.join(process.cwd(), 'src', 'data');
    const products = JSON.parse(await fs.readFile(path.join(dataDir, 'products.json'), 'utf8'));
    const categories = JSON.parse(await fs.readFile(path.join(dataDir, 'categories.json'), 'utf8'));
    const workshop = JSON.parse(await fs.readFile(path.join(dataDir, 'workshop.json'), 'utf8'));
    const stories = JSON.parse(await fs.readFile(path.join(dataDir, 'stories.json'), 'utf8'));
    const eventsJson = JSON.parse(await fs.readFile(path.join(dataDir, 'events.json'), 'utf8'));

    console.log(`Seeding ${products.length} products & rentals...`);
    const productRows = products.map((p, idx) => ({
        id: p.id,
        name: p.name,
        description: p.description || '',
        image_url: p.imageUrl,
        item_type: p.itemType || 'shop',
        main_category: p.mainCategory || 'hampers',
        occasions: p.occasions || [],
        collection_tag: p.collectionTag || '',
        event_tags: p.eventTags || [],
        valentine_category: p.valentineCategory || '',
        notes: p.notes || { top: '', heart: '', base: '' },
        variants: p.variants || [],
        sort_order: idx,
        updated_at: new Date().toISOString(),
    }));

    const { error: prodErr } = await supabase.from('products').upsert(productRows, { onConflict: 'id' });
    if (prodErr) throw prodErr;

    console.log('Seeding categories, workshop, and stories config...');
    const configRows = [
        { key: 'categories', value: categories, updated_at: new Date().toISOString() },
        { key: 'workshop', value: workshop, updated_at: new Date().toISOString() },
        { key: 'stories', value: stories, updated_at: new Date().toISOString() },
    ];
    const { error: cfgErr } = await supabase.from('store_config').upsert(configRows, { onConflict: 'key' });
    if (cfgErr) throw cfgErr;

    console.log(`Seeding ${eventsJson.events?.length || 0} promo events...`);
    const eventRows = (eventsJson.events || []).map((ev) => ({
        id: ev.id,
        name: ev.name,
        is_active: Boolean(ev.isActive),
        start_date: ev.startDate,
        end_date: ev.endDate,
        primary_color: ev.theme?.primaryColor || '#8A6619',
        accent_color: ev.theme?.accentColor || '#C59B27',
        light_bg: ev.theme?.lightBg || '#FFFFFF',
        banner_bg: ev.theme?.bannerBg || '',
        banner_text: ev.banner?.text || '',
        banner_link: ev.banner?.link || '/collection/all',
        banner_dismissible: ev.banner?.dismissible ?? true,
        discount_percent: ev.discountPercent || 0,
        hero_headline: ev.heroOverride?.headline || '',
        hero_tagline: ev.heroOverride?.tagline || '',
        hero_image: ev.heroOverride?.image || '',
        featured_products: ev.featuredProducts || [],
    }));
    if (eventRows.length > 0) {
        const { error: evErr } = await supabase.from('events').upsert(eventRows, { onConflict: 'id' });
        if (evErr) throw evErr;
    }

    console.log('Supabase seed complete!');
}

main().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
});
