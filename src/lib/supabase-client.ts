import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const isSupabaseAuthConfigured = Boolean(
    supabaseUrl &&
        supabaseAnonKey &&
        supabaseUrl.startsWith('http') &&
        supabaseAnonKey.length > 10 &&
        !supabaseUrl.includes('YOUR_PROJECT_ID')
);

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
    if (!isSupabaseAuthConfigured) return null;
    if (!cachedClient) {
        cachedClient = createClient(supabaseUrl, supabaseAnonKey, {
            auth: {
                persistSession: true,
                autoRefreshToken: true,
                detectSessionInUrl: true,
            },
        });
    }
    return cachedClient;
}
