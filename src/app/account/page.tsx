"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
    CheckCircle2,
    ExternalLink,
    KeyRound,
    LogOut,
    MessageCircle,
    Package,
    RefreshCw,
    ShieldCheck,
    Truck,
    UserCheck,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getSupabaseClient } from '@/lib/supabase-client';
import {
    buildCourierTrackingUrl,
    DEFAULT_CUSTOMER_PASSWORD,
    OrderStatus,
} from '@/types/orders';

const ORDER_STEPS: OrderStatus[] = ['Confirmed', 'Packed', 'Dispatched', 'Delivered'];

const INDIAN_STATES = [
    'Kerala',
    'Tamil Nadu',
    'Karnataka',
    'Maharashtra',
    'Delhi NCR',
    'Telangana',
    'Gujarat',
    'West Bengal',
    'Other State',
];

export default function AccountPage() {
    const {
        user,
        profile,
        isAdmin,
        authLoading,
        orders,
        refreshProfile,
        refreshOrders,
        updateProfileDetails,
        signOut,
    } = useAuth();

    const [authTab, setAuthTab] = useState<'signin' | 'signup' | 'reset'>('signin');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [phone, setPhone] = useState('');
    const [authSubmitting, setAuthSubmitting] = useState(false);
    const [authError, setAuthError] = useState<string | null>(null);
    const [authSuccess, setAuthSuccess] = useState<string | null>(null);

    // Editable Shipping Profile
    const [editName, setEditName] = useState('');
    const [editPhone, setEditPhone] = useState('');
    const [editAddress, setEditAddress] = useState('');
    const [editCity, setEditCity] = useState('');
    const [editState, setEditState] = useState('Kerala');
    const [editPincode, setEditPincode] = useState('');
    const [savingProfile, setSavingProfile] = useState(false);
    const [profileToast, setProfileToast] = useState('');

    // Change Password
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [updatingPassword, setUpdatingPassword] = useState(false);
    const [passwordMsg, setPasswordMsg] = useState<{ ok: boolean; text: string } | null>(null);
    const [refreshingOrders, setRefreshingOrders] = useState(false);

    useEffect(() => {
        if (profile) {
            setEditName(profile.fullName || '');
            setEditPhone(profile.phone || '');
            setEditAddress(profile.addressLine || '');
            setEditCity(profile.city || '');
            setEditState(profile.state || 'Kerala');
            setEditPincode(profile.pincode || '');
        }
    }, [profile]);

    const handleSignIn = async (e: React.FormEvent) => {
        e.preventDefault();
        setAuthError(null);
        setAuthSuccess(null);

        const supabase = getSupabaseClient();
        if (!supabase) {
            setAuthError('Supabase Auth is not configured.');
            return;
        }

        setAuthSubmitting(true);
        const { error } = await supabase.auth.signInWithPassword({
            email: email.trim().toLowerCase(),
            password,
        });
        setAuthSubmitting(false);

        if (error) {
            if (error.message.toLowerCase().includes('email not confirmed')) {
                setAuthError(
                    'This account is pending confirmation. Run migration_auth_orders.sql in Supabase SQL Editor and turn off "Confirm email" in Supabase Auth settings.'
                );
            } else {
                setAuthError(error.message);
            }
        }
    };

    const handleSignUp = async (e: React.FormEvent) => {
        e.preventDefault();
        setAuthError(null);
        setAuthSuccess(null);

        const supabase = getSupabaseClient();
        if (!supabase) {
            setAuthError('Supabase Auth is not configured.');
            return;
        }

        if (password.length < 6) {
            setAuthError('Password must be at least 6 characters.');
            return;
        }

        setAuthSubmitting(true);
        const cleanEmail = email.trim().toLowerCase();

        const { data, error } = await supabase.auth.signUp({
            email: cleanEmail,
            password,
            options: {
                data: {
                    full_name: fullName.trim(),
                    phone: phone.trim(),
                },
            },
        });

        if (error) {
            setAuthSubmitting(false);
            setAuthError(error.message);
            return;
        }

        if (data.user && data.session) {
            setAuthSubmitting(false);
            return;
        }

        const { error: signInErr } = await supabase.auth.signInWithPassword({
            email: cleanEmail,
            password,
        });
        setAuthSubmitting(false);

        if (signInErr) {
            setAuthSuccess(
                `Account created for ${cleanEmail}. Sign in right below with your password.`
            );
            setAuthTab('signin');
        }
    };

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setAuthError(null);
        setAuthSuccess(null);

        const supabase = getSupabaseClient();
        if (!supabase) return;

        setAuthSubmitting(true);
        const { error } = await supabase.auth.resetPasswordForEmail(
            email.trim().toLowerCase(),
            {
                redirectTo:
                    typeof window !== 'undefined'
                        ? `${window.location.origin}/auth/callback`
                        : undefined,
            }
        );
        setAuthSubmitting(false);

        if (error) {
            setAuthError(error.message);
        } else {
            setAuthSuccess('Password reset link sent to your email.');
        }
    };

    const handleSaveProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;
        setSavingProfile(true);
        setProfileToast('');
        try {
            await updateProfileDetails({
                fullName: editName.trim(),
                phone: editPhone.trim(),
                addressLine: editAddress.trim(),
                city: editCity.trim(),
                state: editState,
                pincode: editPincode.trim(),
            });
            await refreshProfile();
            setProfileToast('Delivery details saved');
            setTimeout(() => setProfileToast(''), 2500);
        } catch (err) {
            setProfileToast(err instanceof Error ? err.message : 'Could not save profile');
        } finally {
            setSavingProfile(false);
        }
    };

    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setPasswordMsg(null);
        if (!user) return;
        if (newPassword.length < 6) {
            setPasswordMsg({ ok: false, text: 'Password must be at least 6 characters.' });
            return;
        }
        if (newPassword !== confirmPassword) {
            setPasswordMsg({ ok: false, text: 'Passwords do not match.' });
            return;
        }

        const supabase = getSupabaseClient();
        if (!supabase) return;

        setUpdatingPassword(true);
        try {
            const { error } = await supabase.auth.updateUser({ password: newPassword });
            if (error) throw error;

            await updateProfileDetails({ mustChangePassword: false });
            setNewPassword('');
            setConfirmPassword('');
            setPasswordMsg({
                ok: true,
                text: 'Password updated! You can now sign in with your private password.',
            });
        } catch (err) {
            setPasswordMsg({
                ok: false,
                text: err instanceof Error ? err.message : 'Could not update password.',
            });
        } finally {
            setUpdatingPassword(false);
        }
    };

    if (authLoading) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center text-xs text-neutral-500">
                Loading account...
            </div>
        );
    }

    if (!user) {
        return (
            <div className="min-h-screen bg-white px-4 py-10 sm:py-16">
                <div className="mx-auto max-w-md rounded-3xl border border-brand-border bg-white p-6 sm:p-8 shadow-sm">
                    <div className="text-center space-y-2">
                        <div className="relative w-14 h-14 mx-auto rounded-full overflow-hidden border border-brand-accent/40 bg-white">
                            <Image
                                src="/images/logo.png"
                                alt="Hamper World"
                                fill
                                sizes="56px"
                                className="object-contain p-1"
                            />
                        </div>
                        <h1 className="font-serif text-2xl font-semibold text-neutral-900">
                            {authTab === 'signin'
                                ? 'Sign In to Hamper World'
                                : authTab === 'signup'
                                ? 'Create Account'
                                : 'Reset Password'}
                        </h1>
                        <p className="text-xs text-neutral-500">
                            Track orders &amp; rentals, save delivery details
                        </p>
                    </div>

                    {/* Tabs */}
                    <div className="mt-6 grid grid-cols-2 gap-1.5 rounded-full bg-neutral-100 p-1 text-xs font-semibold">
                        <button
                            type="button"
                            onClick={() => {
                                setAuthTab('signin');
                                setAuthError(null);
                            }}
                            className={`py-2 rounded-full transition-all ${
                                authTab === 'signin'
                                    ? 'bg-white text-brand-primary shadow-sm'
                                    : 'text-neutral-500'
                            }`}
                        >
                            Sign In
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setAuthTab('signup');
                                setAuthError(null);
                            }}
                            className={`py-2 rounded-full transition-all ${
                                authTab === 'signup'
                                    ? 'bg-white text-brand-primary shadow-sm'
                                    : 'text-neutral-500'
                            }`}
                        >
                            Create Account
                        </button>
                    </div>

                    {authSuccess && (
                        <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900 flex items-start gap-2">
                            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700 mt-0.5" />
                            <span>{authSuccess}</span>
                        </div>
                    )}

                    {authError && (
                        <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
                            {authError}
                        </div>
                    )}

                    {authTab === 'signin' && (
                        <form onSubmit={handleSignIn} className="mt-5 space-y-3.5 text-xs">
                            <div>
                                <label className="block font-medium text-neutral-600 mb-1">
                                    Email Address
                                </label>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="you@example.com"
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 bg-brand-soft/30 text-sm focus:outline-none focus:border-brand-accent focus:bg-white"
                                />
                            </div>
                            <div>
                                <label className="block font-medium text-neutral-600 mb-1">
                                    Password
                                </label>
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter password"
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 bg-brand-soft/30 text-sm focus:outline-none focus:border-brand-accent focus:bg-white"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={authSubmitting}
                                className="w-full py-3 rounded-full bg-brand-accent text-white text-xs font-semibold uppercase tracking-wider hover:bg-brand-primary transition-colors disabled:opacity-50"
                            >
                                {authSubmitting ? 'Signing In...' : 'Sign In'}
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    setAuthTab('reset');
                                    setAuthError(null);
                                    setAuthSuccess(null);
                                }}
                                className="w-full py-1 text-center text-xs text-neutral-500 hover:text-brand-primary"
                            >
                                Forgot password?
                            </button>

                            <div className="p-3.5 rounded-2xl bg-brand-soft border border-brand-border text-center text-xs text-neutral-600 leading-relaxed">
                                Ordered at checkout? Sign in with your order email &amp; temp password{' '}
                                <strong className="text-brand-primary">{DEFAULT_CUSTOMER_PASSWORD}</strong>, then set your private password.
                            </div>
                        </form>
                    )}

                    {authTab === 'signup' && (
                        <form onSubmit={handleSignUp} className="mt-5 space-y-3 text-xs">
                            <div>
                                <label className="block font-medium text-neutral-600 mb-1">
                                    Full Name *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    placeholder="e.g. Aisha Khan"
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 bg-brand-soft/30 text-sm focus:outline-none focus:border-brand-accent focus:bg-white"
                                />
                            </div>
                            <div>
                                <label className="block font-medium text-neutral-600 mb-1">
                                    WhatsApp Mobile (10 digits)
                                </label>
                                <input
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                                    placeholder="10-digit mobile number"
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 bg-brand-soft/30 text-sm focus:outline-none focus:border-brand-accent focus:bg-white"
                                />
                            </div>
                            <div>
                                <label className="block font-medium text-neutral-600 mb-1">
                                    Email Address *
                                </label>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="you@example.com"
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 bg-brand-soft/30 text-sm focus:outline-none focus:border-brand-accent focus:bg-white"
                                />
                            </div>
                            <div>
                                <label className="block font-medium text-neutral-600 mb-1">
                                    Create Password (min 6 chars) *
                                </label>
                                <input
                                    type="password"
                                    required
                                    minLength={6}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="At least 6 characters"
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 bg-brand-soft/30 text-sm focus:outline-none focus:border-brand-accent focus:bg-white"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={authSubmitting}
                                className="w-full py-3 rounded-full bg-brand-accent text-white text-xs font-semibold uppercase tracking-wider hover:bg-brand-primary transition-colors disabled:opacity-50"
                            >
                                {authSubmitting ? 'Creating Account...' : 'Create Account'}
                            </button>
                        </form>
                    )}

                    {authTab === 'reset' && (
                        <form onSubmit={handleResetPassword} className="mt-5 space-y-3 text-xs">
                            <div>
                                <label className="block font-medium text-neutral-600 mb-1">
                                    Account Email
                                </label>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="you@example.com"
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 bg-brand-soft/30 text-sm focus:outline-none focus:border-brand-accent focus:bg-white"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={authSubmitting}
                                className="w-full py-3 rounded-full bg-brand-accent text-white text-xs font-semibold uppercase tracking-wider hover:bg-brand-primary transition-colors disabled:opacity-50"
                            >
                                Send Password Reset Email
                            </button>
                            <button
                                type="button"
                                onClick={() => setAuthTab('signin')}
                                className="w-full py-1 text-center text-xs text-neutral-500 hover:text-neutral-900"
                            >
                                Back to Sign In
                            </button>
                        </form>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white min-h-screen px-4 py-8 md:py-12 pb-24">
            <div className="mx-auto max-w-5xl space-y-6">
                {/* Account Header */}
                <div className="rounded-3xl border border-brand-border bg-white p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-12 h-12 rounded-full bg-brand-soft border border-brand-accent/40 flex items-center justify-center text-brand-primary shrink-0">
                            <UserCheck className="w-6 h-6" />
                        </div>
                        <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                                <h1 className="font-serif text-lg sm:text-xl font-semibold text-neutral-900 truncate">
                                    {profile?.fullName || user.email}
                                </h1>
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                                    <CheckCircle2 className="w-3 h-3" /> Active Account
                                </span>
                                {isAdmin && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft border border-brand-border px-2.5 py-0.5 text-[11px] font-semibold text-brand-primary">
                                        <ShieldCheck className="w-3 h-3" /> Store Admin
                                    </span>
                                )}
                            </div>
                            <p className="text-xs text-neutral-500 break-all mt-0.5">{user.email}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {isAdmin && (
                            <Link
                                href="/admin"
                                className="inline-flex items-center gap-1.5 rounded-full bg-brand-accent px-4 py-2 text-xs font-semibold text-white hover:bg-brand-primary transition-colors"
                            >
                                <ShieldCheck className="w-4 h-4" />
                                Admin Studio
                            </Link>
                        )}
                        <button
                            type="button"
                            onClick={signOut}
                            className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-4 py-2 text-xs font-medium text-neutral-700 hover:border-brand-border"
                        >
                            <LogOut className="w-3.5 h-3.5" />
                            Sign Out
                        </button>
                    </div>
                </div>

                {/* Temp Password Notice */}
                {profile?.mustChangePassword && (
                    <div className="flex items-start gap-3 rounded-2xl border border-brand-accent bg-brand-soft p-4 text-xs text-neutral-800">
                        <KeyRound className="w-5 h-5 shrink-0 text-brand-primary mt-0.5" />
                        <div>
                            <p className="font-semibold text-brand-primary text-sm">
                                Action Required: Change Your Temporary Password
                            </p>
                            <p className="mt-0.5 text-neutral-600 leading-relaxed">
                                Your account was auto-created at checkout with temporary password{' '}
                                <code className="px-1.5 py-0.5 rounded bg-white border border-brand-border font-bold">
                                    {DEFAULT_CUSTOMER_PASSWORD}
                                </code>
                                . Please set your own private password below.
                            </p>
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Orders & Rental Tracking */}
                    <div className="lg:col-span-7 space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Package className="w-5 h-5 text-brand-primary" />
                                <h2 className="font-serif text-lg font-semibold text-neutral-900">
                                    My Orders &amp; Event Rentals
                                </h2>
                            </div>
                            <button
                                type="button"
                                onClick={async () => {
                                    setRefreshingOrders(true);
                                    await refreshOrders();
                                    setRefreshingOrders(false);
                                }}
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-primary hover:text-brand-dark"
                            >
                                <RefreshCw className={`w-3.5 h-3.5 ${refreshingOrders ? 'animate-spin' : ''}`} />
                                Refresh
                            </button>
                        </div>

                        {orders.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-brand-border bg-brand-soft/30 p-8 text-center space-y-3">
                                <p className="text-xs sm:text-sm text-neutral-600">
                                    You haven&apos;t placed an order or rental booking yet.
                                </p>
                                <div className="flex justify-center gap-2">
                                    <Link
                                        href="/products"
                                        className="px-4 py-2 rounded-full bg-brand-accent text-white text-xs font-semibold"
                                    >
                                        Browse Products
                                    </Link>
                                    <Link
                                        href="/rentals"
                                        className="px-4 py-2 rounded-full border border-brand-border bg-white text-brand-primary text-xs font-semibold"
                                    >
                                        Event Rentals
                                    </Link>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {orders.map((order) => {
                                    const stepIdx = Math.max(0, ORDER_STEPS.indexOf(order.status));
                                    const trackUrl = buildCourierTrackingUrl(
                                        order.courierName,
                                        order.trackingNumber,
                                        order.trackingUrl
                                    );
                                    const waText = encodeURIComponent(
                                        `Hello Hamper World! Checking status for Order #${order.orderNumber}.`
                                    );

                                    return (
                                        <div
                                            key={order.id}
                                            className="rounded-2xl border border-brand-border bg-white p-4 sm:p-5 space-y-3.5"
                                        >
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <div>
                                                    <div className="text-sm font-semibold text-brand-primary">
                                                        Order #{order.orderNumber}
                                                    </div>
                                                    <div className="text-xs text-neutral-500">
                                                        {new Date(order.createdAt).toLocaleDateString()} • ₹{order.totalInr}
                                                    </div>
                                                </div>
                                                <span className="px-3 py-1 rounded-full bg-brand-soft border border-brand-border text-xs font-semibold text-brand-primary">
                                                    {order.status}
                                                </span>
                                            </div>

                                            {/* 4-Step Progress Bar */}
                                            <div className="grid grid-cols-4 gap-1.5 pt-1">
                                                {ORDER_STEPS.map((st, idx) => (
                                                    <div key={st} className="text-center space-y-1">
                                                        <div
                                                            className={`h-1.5 rounded-full ${
                                                                idx <= stepIdx ? 'bg-brand-accent' : 'bg-neutral-200'
                                                            }`}
                                                        />
                                                        <div
                                                            className={`text-[11px] ${
                                                                idx <= stepIdx
                                                                    ? 'text-brand-primary font-semibold'
                                                                    : 'text-neutral-400'
                                                            }`}
                                                        >
                                                            {st}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>

                                            {/* Order Items */}
                                            <div className="pt-2 border-t border-neutral-100 space-y-1 text-xs text-neutral-700">
                                                {order.items.map((it, idx) => (
                                                    <div key={idx} className="flex justify-between gap-2">
                                                        <span>
                                                            • {it.quantity}x {it.name}
                                                            {it.itemType === 'rental' ? ' [RENTAL]' : ''} ({it.size})
                                                        </span>
                                                        <span className="shrink-0 font-medium">
                                                            ₹{it.unitPrice * it.quantity}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>

                                            {/* Tracking / WhatsApp Footer */}
                                            <div className="pt-2 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                                                {order.trackingNumber ? (
                                                    <div className="flex items-center gap-2 text-neutral-600">
                                                        <Truck className="w-3.5 h-3.5 text-brand-primary" />
                                                        <span>
                                                            {order.courierName || 'Courier'}: {order.trackingNumber}
                                                        </span>
                                                        {trackUrl && (
                                                            <a
                                                                href={trackUrl}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="inline-flex items-center gap-1 text-brand-primary font-semibold hover:underline"
                                                            >
                                                                Track <ExternalLink className="w-3 h-3" />
                                                            </a>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <span className="text-neutral-400">
                                                        Updates appear live as your order progresses
                                                    </span>
                                                )}

                                                <a
                                                    href={`https://wa.me/919526689880?text=${waText}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 text-brand-primary font-medium hover:underline"
                                                >
                                                    <MessageCircle className="w-3.5 h-3.5" />
                                                    WhatsApp Help
                                                </a>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Right Column: Saved Delivery Profile & Change Password */}
                    <div className="lg:col-span-5 space-y-5">
                        <form
                            onSubmit={handleSaveProfile}
                            className="rounded-2xl border border-brand-border bg-white p-5 space-y-3 text-xs"
                        >
                            <div className="flex items-center justify-between">
                                <h2 className="font-serif text-base font-semibold text-neutral-900">
                                    Saved Delivery Details
                                </h2>
                                {profileToast && (
                                    <span className="text-emerald-700 font-medium">{profileToast}</span>
                                )}
                            </div>
                            <p className="text-neutral-500">
                                Auto-fills your checkout form on future orders &amp; rentals.
                            </p>

                            <div>
                                <label className="block font-medium text-neutral-600 mb-1">Full Name</label>
                                <input
                                    type="text"
                                    value={editName}
                                    onChange={(e) => setEditName(e.target.value)}
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-brand-accent"
                                />
                            </div>

                            <div>
                                <label className="block font-medium text-neutral-600 mb-1">
                                    WhatsApp Mobile (10 digits)
                                </label>
                                <input
                                    type="tel"
                                    value={editPhone}
                                    onChange={(e) => setEditPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-brand-accent"
                                />
                            </div>

                            <div>
                                <label className="block font-medium text-neutral-600 mb-1">
                                    Street / Event Venue Address
                                </label>
                                <input
                                    type="text"
                                    value={editAddress}
                                    onChange={(e) => setEditAddress(e.target.value)}
                                    placeholder="House / Flat, Street, Landmark"
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-brand-accent"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-2.5">
                                <div>
                                    <label className="block font-medium text-neutral-600 mb-1">City</label>
                                    <input
                                        type="text"
                                        value={editCity}
                                        onChange={(e) => setEditCity(e.target.value)}
                                        className="w-full px-3 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-brand-accent"
                                    />
                                </div>
                                <div>
                                    <label className="block font-medium text-neutral-600 mb-1">PIN Code</label>
                                    <input
                                        type="text"
                                        maxLength={6}
                                        value={editPincode}
                                        onChange={(e) => setEditPincode(e.target.value.replace(/\D/g, ''))}
                                        className="w-full px-3 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-brand-accent"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block font-medium text-neutral-600 mb-1">State</label>
                                <select
                                    value={editState}
                                    onChange={(e) => setEditState(e.target.value)}
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 bg-white text-sm focus:outline-none focus:border-brand-accent"
                                >
                                    {INDIAN_STATES.map((st) => (
                                        <option key={st} value={st}>
                                            {st}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <button
                                type="submit"
                                disabled={savingProfile}
                                className="w-full py-2.5 rounded-full bg-brand-accent text-white text-xs font-semibold uppercase tracking-wider hover:bg-brand-primary transition-colors disabled:opacity-50"
                            >
                                {savingProfile ? 'Saving...' : 'Save Delivery Profile'}
                            </button>
                        </form>

                        {/* Change Password */}
                        <form
                            onSubmit={handleChangePassword}
                            className="rounded-2xl border border-neutral-200 bg-white p-5 space-y-3 text-xs"
                        >
                            <div className="flex items-center gap-2">
                                <KeyRound className="w-4 h-4 text-brand-primary" />
                                <h2 className="font-serif text-base font-semibold text-neutral-900">
                                    Change Password
                                </h2>
                            </div>
                            <div>
                                <label className="block font-medium text-neutral-600 mb-1">
                                    New Password (min 6 chars)
                                </label>
                                <input
                                    type="password"
                                    required
                                    minLength={6}
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder="New private password"
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-brand-accent"
                                />
                            </div>
                            <div>
                                <label className="block font-medium text-neutral-600 mb-1">
                                    Confirm Password
                                </label>
                                <input
                                    type="password"
                                    required
                                    minLength={6}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="Re-enter password"
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-brand-accent"
                                />
                            </div>
                            {passwordMsg && (
                                <p
                                    className={`p-2.5 rounded-xl text-xs font-medium ${
                                        passwordMsg.ok
                                            ? 'bg-emerald-50 text-emerald-700'
                                            : 'bg-red-50 text-red-700'
                                    }`}
                                >
                                    {passwordMsg.text}
                                </p>
                            )}
                            <button
                                type="submit"
                                disabled={updatingPassword}
                                className="w-full py-2.5 rounded-full border border-brand-accent text-brand-primary text-xs font-semibold hover:bg-brand-soft transition-colors disabled:opacity-50"
                            >
                                {updatingPassword ? 'Updating...' : 'Update Password'}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
