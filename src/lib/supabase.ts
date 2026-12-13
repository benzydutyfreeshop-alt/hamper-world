import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

export function isSupabaseConfigured(): boolean {
    return Boolean(
        supabaseUrl &&
            supabaseServiceKey &&
            supabaseUrl.startsWith('https://') &&
            !supabaseUrl.includes('your_')
    );
}

let cachedAdmin: SupabaseClient | null = null;
let cachedPublic: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseClient | null {
    if (!isSupabaseConfigured()) return null;
    if (!cachedAdmin) {
        cachedAdmin = createClient(supabaseUrl, supabaseServiceKey, {
            auth: { persistSession: false },
        });
    }
    return cachedAdmin;
}

export function getSupabasePublic(): SupabaseClient | null {
    if (!supabaseUrl || !supabaseAnonKey) return null;
    if (!cachedPublic) {
        cachedPublic = createClient(supabaseUrl, supabaseAnonKey, {
            auth: { persistSession: false },
        });
    }
    return cachedPublic;
}

// Legacy export kept for compatibility
export const supabaseAdmin = getSupabaseAdmin();
export const supabase = getSupabasePublic();
