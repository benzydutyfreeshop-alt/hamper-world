import fs from 'node:fs/promises';
import path from 'node:path';
import {
    Product,
    StoreCategory,
    StoreOccasion,
    products as fallbackProducts,
    initialCategories,
    initialOccasions,
} from '@/types/products';
import {
    WorkshopBox,
    WorkshopFiller,
    WORKSHOP_BOXES,
    WORKSHOP_FILLERS,
} from '@/data/workshop';
import storiesData from '@/data/stories.json';
import { getSupabaseAdmin } from '@/lib/supabase';

export interface StorySlide {
    id: string;
    imageUrl: string;
    caption?: string;
}

export interface StoryGroup {
    id: string;
    title: string;
    coverImage: string;
    ctaLabel?: string;
    ctaHref?: string;
    updatedAt: string;
    slides: StorySlide[];
}

export interface StorySettings {
    instagramUrl: string;
    instagramLabel: string;
    afterSeenMode: 'remove' | 'unring';
    slideDurationSec: number;
}

interface ProductRow {
    id: string;
    name: string;
    description: string;
    image_url: string;
    item_type: 'shop' | 'rental';
    main_category: string;
    occasions: string[];
    collection_tag?: string;
    event_tags?: string[];
    valentine_category?: string;
    notes: { top: string; heart: string; base: string };
    variants: Product['variants'];
    sort_order?: number;
}

const DATA_DIR = path.join(process.cwd(), 'src', 'data');
const PRODUCTS_PATH = path.join(DATA_DIR, 'products.json');
const CATEGORIES_PATH = path.join(DATA_DIR, 'categories.json');
const WORKSHOP_PATH = path.join(DATA_DIR, 'workshop.json');
const STORIES_PATH = path.join(DATA_DIR, 'stories.json');

function rowToProduct(row: ProductRow): Product {
    return {
        id: row.id,
        name: row.name,
        description: row.description || '',
        imageUrl: row.image_url,
        itemType: row.item_type || 'shop',
        mainCategory: row.main_category || 'hampers',
        occasions: row.occasions || [],
        collectionTag: row.collection_tag || '',
        eventTags: row.event_tags || [],
        valentineCategory: row.valentine_category || '',
        notes: row.notes || { top: '', heart: '', base: '' },
        variants: row.variants || [],
    };
}

function productToRow(p: Product, sortOrder = 0) {
    return {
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
        sort_order: sortOrder,
        updated_at: new Date().toISOString(),
    };
}

async function tryWriteLocalFile(filePath: string, data: unknown): Promise<void> {
    try {
        await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');
    } catch {
        // Read-only filesystem on Vercel serverless is expected
    }
}

export async function readProducts(): Promise<Product[]> {
    const sb = getSupabaseAdmin();
    if (sb) {
        try {
            const { data, error } = await sb
                .from('products')
                .select('*')
                .order('sort_order', { ascending: true })
                .order('created_at', { ascending: false });
            if (!error && data && data.length > 0) {
                return (data as ProductRow[]).map(rowToProduct);
            }
        } catch {}
    }

    try {
        const raw = await fs.readFile(PRODUCTS_PATH, 'utf8');
        return JSON.parse(raw) as Product[];
    } catch {
        return fallbackProducts;
    }
}

export async function upsertProductInStore(item: Product): Promise<Product[]> {
    const current = await readProducts();
    const exists = current.some((p) => p.id === item.id);
    const updated = exists
        ? current.map((p) => (p.id === item.id ? item : p))
        : [item, ...current];

    const sb = getSupabaseAdmin();
    if (sb) {
        try {
            const sortOrder = exists ? current.findIndex((p) => p.id === item.id) : -1;
            const { error } = await sb
                .from('products')
                .upsert(productToRow(item, sortOrder), { onConflict: 'id' });
            if (error) {
                console.error('Supabase product upsert error:', error.message);
            }
        } catch (err) {
            console.error('Supabase product upsert failed:', err);
        }
    }

    await tryWriteLocalFile(PRODUCTS_PATH, updated);
    return updated;
}

export async function deleteProductInStore(id: string): Promise<Product[]> {
    const current = await readProducts();
    const updated = current.filter((p) => p.id !== id);

    const sb = getSupabaseAdmin();
    if (sb) {
        try {
            const { error } = await sb.from('products').delete().eq('id', id);
            if (error) {
                console.error('Supabase product delete error:', error.message);
            }
        } catch (err) {
            console.error('Supabase product delete failed:', err);
        }
    }

    await tryWriteLocalFile(PRODUCTS_PATH, updated);
    return updated;
}

async function readConfigKey<T>(key: string): Promise<T | null> {
    const sb = getSupabaseAdmin();
    if (!sb) return null;
    try {
        const { data, error } = await sb
            .from('store_config')
            .select('value')
            .eq('key', key)
            .single();
        if (!error && data?.value) return data.value as T;
    } catch {}
    return null;
}

async function writeConfigKey(key: string, value: unknown): Promise<void> {
    const sb = getSupabaseAdmin();
    if (!sb) return;
    try {
        const { error } = await sb.from('store_config').upsert(
            { key, value, updated_at: new Date().toISOString() },
            { onConflict: 'key' }
        );
        if (error) console.error(`Supabase config upsert (${key}) error:`, error.message);
    } catch (err) {
        console.error(`Supabase config upsert (${key}) failed:`, err);
    }
}

export async function readCategoriesAndOccasions(): Promise<{
    categories: StoreCategory[];
    occasions: StoreOccasion[];
}> {
    const remote = await readConfigKey<{
        categories?: StoreCategory[];
        occasions?: StoreOccasion[];
    }>('categories');
    if (remote?.categories && remote?.occasions) {
        return { categories: remote.categories, occasions: remote.occasions };
    }

    try {
        const raw = await fs.readFile(CATEGORIES_PATH, 'utf8');
        const parsed = JSON.parse(raw);
        return {
            categories: parsed.categories || initialCategories,
            occasions: parsed.occasions || initialOccasions,
        };
    } catch {
        return { categories: initialCategories, occasions: initialOccasions };
    }
}

export async function writeCategoriesAndOccasions(data: {
    categories: StoreCategory[];
    occasions: StoreOccasion[];
}): Promise<void> {
    await writeConfigKey('categories', data);
    await tryWriteLocalFile(CATEGORIES_PATH, data);
}

export async function readWorkshop(): Promise<{
    boxes: WorkshopBox[];
    fillers: WorkshopFiller[];
}> {
    const remote = await readConfigKey<{
        boxes?: WorkshopBox[];
        fillers?: WorkshopFiller[];
    }>('workshop');
    if (remote?.boxes && remote?.fillers) {
        return { boxes: remote.boxes, fillers: remote.fillers };
    }

    try {
        const raw = await fs.readFile(WORKSHOP_PATH, 'utf8');
        const parsed = JSON.parse(raw);
        return {
            boxes: parsed.boxes || WORKSHOP_BOXES,
            fillers: parsed.fillers || WORKSHOP_FILLERS,
        };
    } catch {
        return { boxes: WORKSHOP_BOXES, fillers: WORKSHOP_FILLERS };
    }
}

export async function writeWorkshop(data: {
    boxes: WorkshopBox[];
    fillers: WorkshopFiller[];
}): Promise<void> {
    await writeConfigKey('workshop', data);
    await tryWriteLocalFile(WORKSHOP_PATH, data);
}

export async function readStories(): Promise<{
    settings: StorySettings;
    stories: StoryGroup[];
}> {
    const remote = await readConfigKey<{
        settings?: StorySettings;
        stories?: StoryGroup[];
    }>('stories');
    if (remote?.settings && remote?.stories) {
        return { settings: remote.settings, stories: remote.stories };
    }

    try {
        const raw = await fs.readFile(STORIES_PATH, 'utf8');
        const parsed = JSON.parse(raw);
        return {
            settings: parsed.settings || (storiesData.settings as StorySettings),
            stories: parsed.stories || (storiesData.stories as StoryGroup[]),
        };
    } catch {
        return {
            settings: storiesData.settings as StorySettings,
            stories: storiesData.stories as StoryGroup[],
        };
    }
}

export async function writeStories(data: {
    settings: StorySettings;
    stories: StoryGroup[];
}): Promise<void> {
    await writeConfigKey('stories', data);
    await tryWriteLocalFile(STORIES_PATH, data);
}
