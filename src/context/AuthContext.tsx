"use client";

import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    ReactNode,
} from 'react';
import type { User } from '@supabase/supabase-js';
import { getSupabaseClient } from '@/lib/supabase-client';
import { Order, STORE_ADMIN_EMAIL, UserProfile } from '@/types/orders';

interface AuthContextType {
    user: User | null;
    profile: UserProfile | null;
    isAdmin: boolean;
    authLoading: boolean;
    orders: Order[];
    refreshProfile: () => Promise<void>;
    refreshOrders: () => Promise<void>;
    updateProfileDetails: (patch: Partial<UserProfile>) => Promise<void>;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [orders, setOrders] = useState<Order[]>([]);
    const [authLoading, setAuthLoading] = useState(true);

    const isAdmin = useMemo(() => {
        const email = (user?.email || profile?.email || '').toLowerCase();
        return profile?.role === 'admin' || email === STORE_ADMIN_EMAIL;
    }, [profile?.role, profile?.email, user?.email]);

    const loadProfile = useCallback(async (activeUser: User | null) => {
        const supabase = getSupabaseClient();
        if (!supabase || !activeUser) {
            setProfile(null);
            return;
        }
        try {
            const { data } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', activeUser.id)
                .single();

            if (data) {
                setProfile({
                    id: data.id,
                    email: data.email || activeUser.email || '',
                    fullName: data.full_name || '',
                    phone: data.phone || '',
                    addressLine: data.address_line || '',
                    city: data.city || '',
                    state: data.state || 'Kerala',
                    pincode: data.pincode || '',
                    role: data.role === 'admin' ? 'admin' : 'customer',
                    mustChangePassword: Boolean(data.must_change_password),
                });
            } else {
                setProfile({
                    id: activeUser.id,
                    email: activeUser.email || '',
                    fullName: String(activeUser.user_metadata?.full_name || ''),
                    phone: String(activeUser.user_metadata?.phone || ''),
                    addressLine: String(activeUser.user_metadata?.address_line || ''),
                    city: String(activeUser.user_metadata?.city || ''),
                    state: String(activeUser.user_metadata?.state || 'Kerala'),
                    pincode: String(activeUser.user_metadata?.pincode || ''),
                    role:
                        (activeUser.email || '').toLowerCase() === STORE_ADMIN_EMAIL
                            ? 'admin'
                            : 'customer',
                    mustChangePassword: Boolean(activeUser.user_metadata?.must_change_password),
                });
            }
        } catch {
            // Fallback profile from auth user
        }
    }, []);

    const loadUserOrders = useCallback(async (activeUser: User | null) => {
        if (!activeUser) {
            setOrders([]);
            return;
        }
        try {
            const params = new URLSearchParams();
            params.set('userId', activeUser.id);
            if (activeUser.email) params.set('email', activeUser.email);
            const res = await fetch(`/api/orders?${params.toString()}`, {
                cache: 'no-store',
            });
            if (res.ok) {
                const data = await res.json();
                if (Array.isArray(data.orders)) setOrders(data.orders);
            }
        } catch (err) {
            console.error('Failed to load customer orders:', err);
        }
    }, []);

    useEffect(() => {
        const supabase = getSupabaseClient();
        if (!supabase) {
            setAuthLoading(false);
            return;
        }

        let mounted = true;
        supabase.auth
            .getSession()
            .then(async ({ data }) => {
                if (!mounted) return;
                const activeUser = data.session?.user ?? null;
                setUser(activeUser);
                await Promise.all([loadProfile(activeUser), loadUserOrders(activeUser)]);
            })
            .finally(() => {
                if (mounted) setAuthLoading(false);
            });

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            const activeUser = session?.user ?? null;
            setUser(activeUser);
            void loadProfile(activeUser);
            void loadUserOrders(activeUser);
        });

        return () => {
            mounted = false;
            subscription.unsubscribe();
        };
    }, [loadProfile, loadUserOrders]);

    const refreshProfile = useCallback(async () => {
        await loadProfile(user);
    }, [loadProfile, user]);

    const refreshOrders = useCallback(async () => {
        await loadUserOrders(user);
    }, [loadUserOrders, user]);

    const updateProfileDetails = useCallback(
        async (patch: Partial<UserProfile>) => {
            const supabase = getSupabaseClient();
            if (!supabase || !user) return;
            const dbPatch: Record<string, unknown> = {
                updated_at: new Date().toISOString(),
            };
            if (patch.fullName !== undefined) dbPatch.full_name = patch.fullName;
            if (patch.phone !== undefined) dbPatch.phone = patch.phone;
            if (patch.addressLine !== undefined) dbPatch.address_line = patch.addressLine;
            if (patch.city !== undefined) dbPatch.city = patch.city;
            if (patch.state !== undefined) dbPatch.state = patch.state;
            if (patch.pincode !== undefined) dbPatch.pincode = patch.pincode;
            if (patch.mustChangePassword !== undefined) {
                dbPatch.must_change_password = patch.mustChangePassword;
            }

            const { error } = await supabase
                .from('profiles')
                .update(dbPatch)
                .eq('id', user.id);

            if (error) throw error;
            await loadProfile(user);
        },
        [user, loadProfile]
    );

    const signOut = useCallback(async () => {
        const supabase = getSupabaseClient();
        if (supabase) await supabase.auth.signOut();
        setUser(null);
        setProfile(null);
        setOrders([]);
    }, []);

    return (
        <AuthContext.Provider
            value={{
                user,
                profile,
                isAdmin,
                authLoading,
                orders,
                refreshProfile,
                refreshOrders,
                updateProfileDetails,
                signOut,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
    return ctx;
}
