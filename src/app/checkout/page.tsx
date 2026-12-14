"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, MessageCircle, ShoppingBag, ArrowLeft } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { getSupabaseClient } from '@/lib/supabase-client';
import { DEFAULT_CUSTOMER_PASSWORD, Order } from '@/types/orders';

export default function CheckoutPage() {
    const { items, totalPrice, clearCart } = useCart();
    const { user, profile, refreshOrders } = useAuth();

    const [customerName, setCustomerName] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [addressLine, setAddressLine] = useState('');
    const [city, setCity] = useState('');
    const [stateName, setStateName] = useState('Kerala');
    const [pincode, setPincode] = useState('');
    const [notes, setNotes] = useState('');

    const [submitting, setSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
    const [accountStatus, setAccountStatus] = useState<'created' | 'existing' | 'signed_in' | null>(null);
    const [whatsAppUrl, setWhatsAppUrl] = useState('');

    useEffect(() => {
        if (profile) {
            setCustomerName((prev) => prev || profile.fullName || '');
            setPhone((prev) => prev || profile.phone || '');
            setEmail((prev) => prev || profile.email || user?.email || '');
            setAddressLine((prev) => prev || profile.addressLine || '');
            setCity((prev) => prev || profile.city || '');
            setStateName((prev) => profile.state || prev);
            setPincode((prev) => prev || profile.pincode || '');
        } else if (user?.email) {
            setEmail((prev) => prev || user.email || '');
        }
    }, [profile, user?.email]);

    const autoProvisionAccount = async (): Promise<'created' | 'existing' | 'signed_in'> => {
        if (user) return 'signed_in';
        const cleanEmail = email.trim().toLowerCase();
        const supabase = getSupabaseClient();
        if (!supabase || !cleanEmail) return 'existing';

        try {
            const { data, error } = await supabase.auth.signUp({
                email: cleanEmail,
                password: DEFAULT_CUSTOMER_PASSWORD,
                options: {
                    data: {
                        full_name: customerName.trim(),
                        phone: phone.trim(),
                        address_line: addressLine.trim(),
                        city: city.trim(),
                        state: stateName,
                        pincode: pincode.trim(),
                        must_change_password: true,
                    },
                },
            });

            if (!error && data.user && Array.isArray(data.user.identities) && data.user.identities.length > 0) {
                return 'created';
            }
            return 'existing';
        } catch {
            return 'existing';
        }
    };

    const handlePlaceOrder = async (e: React.FormEvent) => {
        e.preventDefault();
        if (items.length === 0) return;
        setErrorMsg('');
        setSubmitting(true);

        try {
            const prov = await autoProvisionAccount();
            const orderNumber = `HW-${Math.floor(100000 + Math.random() * 900000)}`;
            const cleanEmail = email.trim().toLowerCase();

            const orderPayload: Order = {
                id: `ord-${Date.now()}`,
                orderNumber,
                userId: user?.id,
                customerName: customerName.trim(),
                phone: phone.trim(),
                email: cleanEmail || user?.email || '',
                addressLine: addressLine.trim(),
                city: city.trim(),
                state: stateName,
                pincode: pincode.trim(),
                notes: notes.trim(),
                items: items.map((it) => ({
                    productId: it.product.id,
                    name: it.product.name,
                    category: it.selectedVariant.category,
                    size: it.selectedVariant.size,
                    quantity: it.quantity,
                    unitPrice: it.selectedVariant.price,
                    itemType: it.product.itemType,
                })),
                totalInr: totalPrice,
                status: 'Confirmed',
                paymentMethod: 'WHATSAPP_ORDER',
                paymentStatus: 'PENDING',
                createdAt: new Date().toISOString(),
            };

            const res = await fetch('/api/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ order: orderPayload }),
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                throw new Error(data.error || 'Could not place order');
            }

            let waMsg = `Hello Hamper World! Order #${orderNumber}\n`;
            waMsg += `Name: ${orderPayload.customerName} (${orderPayload.phone})\n`;
            if (orderPayload.addressLine) {
                waMsg += `Address: ${orderPayload.addressLine}, ${orderPayload.city} ${orderPayload.pincode}\n`;
            }
            waMsg += `\nItems:\n`;
            orderPayload.items.forEach((it) => {
                const tag = it.itemType === 'rental' ? ' [RENTAL]' : '';
                waMsg += `• ${it.quantity}x ${it.name}${tag} (${it.category} - ${it.size}) — ₹${it.unitPrice * it.quantity}\n`;
            });
            if (orderPayload.notes) waMsg += `\nNote: ${orderPayload.notes}\n`;
            waMsg += `\nEstimated Total: ₹${orderPayload.totalInr}`;

            const waLink = `https://wa.me/919526689880?text=${encodeURIComponent(waMsg)}`;
            setWhatsAppUrl(waLink);
            setAccountStatus(prov);
            setConfirmedOrder(orderPayload);
            clearCart();
            await refreshOrders();
            window.open(waLink, '_blank');
        } catch (err) {
            setErrorMsg(err instanceof Error ? err.message : 'Failed to place order');
        } finally {
            setSubmitting(false);
        }
    };

    if (confirmedOrder) {
        return (
            <div className="min-h-screen bg-white px-4 py-12">
                <div className="mx-auto max-w-lg rounded-3xl border border-brand-border bg-white p-6 sm:p-8 text-center space-y-4 shadow-sm">
                    <div className="w-14 h-14 mx-auto rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
                        <CheckCircle2 className="w-7 h-7" />
                    </div>
                    <div>
                        <div className="text-xs uppercase tracking-widest font-semibold text-brand-primary">
                            Order Saved
                        </div>
                        <h1 className="font-serif text-2xl font-semibold text-neutral-900 mt-1">
                            Order #{confirmedOrder.orderNumber}
                        </h1>
                        <p className="text-xs text-neutral-500 mt-1">
                            Total Estimate: ₹{confirmedOrder.totalInr}
                        </p>
                    </div>

                    {accountStatus === 'created' && (
                        <div className="p-3.5 rounded-2xl bg-brand-soft border border-brand-border text-xs text-neutral-700 leading-relaxed">
                            An instant account was created for <strong>{confirmedOrder.email}</strong> with temporary password{' '}
                            <code className="px-1.5 py-0.5 rounded bg-white border border-brand-border font-bold">
                                {DEFAULT_CUSTOMER_PASSWORD}
                            </code>
                            . Track your order anytime in <strong>Account</strong>.
                        </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-3 pt-2">
                        <a
                            href={whatsAppUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-5 rounded-full bg-[#25D366] text-white text-xs font-semibold"
                        >
                            <MessageCircle className="w-4 h-4" />
                            Open WhatsApp Chat
                        </a>
                        <Link
                            href="/account"
                            className="flex-1 inline-flex items-center justify-center py-3 px-5 rounded-full bg-brand-accent text-white text-xs font-semibold hover:bg-brand-primary transition-colors"
                        >
                            Track in Account
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    if (items.length === 0) {
        return (
            <div className="min-h-screen bg-white px-4 py-16 text-center space-y-4">
                <ShoppingBag className="w-12 h-12 mx-auto text-neutral-300" />
                <h1 className="font-serif text-2xl text-neutral-900">Your Bag is Empty</h1>
                <Link
                    href="/products"
                    className="inline-block px-6 py-2.5 rounded-full bg-brand-accent text-white text-xs font-semibold"
                >
                    Browse Products
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white px-4 py-8 md:py-12 pb-24">
            <div className="mx-auto max-w-4xl space-y-6">
                <Link
                    href="/products"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-brand-primary"
                >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Continue Shopping
                </Link>

                <div>
                    <span className="text-xs uppercase tracking-[0.2em] font-semibold text-brand-primary">
                        Checkout &amp; Order Tracking
                    </span>
                    <h1 className="font-serif text-2xl md:text-4xl text-neutral-900 mt-1">
                        Complete Your Order
                    </h1>
                </div>

                {errorMsg && (
                    <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700">
                        {errorMsg}
                    </div>
                )}

                <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-7 rounded-2xl border border-brand-border bg-white p-5 space-y-3.5 text-xs">
                        <div className="flex items-center justify-between">
                            <h2 className="font-serif text-base font-semibold text-neutral-900">
                                Customer &amp; Delivery Details
                            </h2>
                            {!user && (
                                <Link href="/account" className="text-brand-primary font-semibold hover:underline">
                                    Have an account? Sign in
                                </Link>
                            )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block font-medium text-neutral-600 mb-1">Full Name *</label>
                                <input
                                    type="text"
                                    required
                                    value={customerName}
                                    onChange={(e) => setCustomerName(e.target.value)}
                                    placeholder="Your name"
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-brand-accent"
                                />
                            </div>
                            <div>
                                <label className="block font-medium text-neutral-600 mb-1">
                                    WhatsApp Mobile *
                                </label>
                                <input
                                    type="tel"
                                    required
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 12))}
                                    placeholder="10-digit WhatsApp number"
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-brand-accent"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block font-medium text-neutral-600 mb-1">
                                Email Address (to track your order in /account) *
                            </label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@example.com"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-brand-accent"
                            />
                        </div>

                        <div>
                            <label className="block font-medium text-neutral-600 mb-1">
                                Delivery / Event Venue Address
                            </label>
                            <input
                                type="text"
                                value={addressLine}
                                onChange={(e) => setAddressLine(e.target.value)}
                                placeholder="House / Flat, Street, Landmark"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-brand-accent"
                            />
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            <div>
                                <label className="block font-medium text-neutral-600 mb-1">City</label>
                                <input
                                    type="text"
                                    value={city}
                                    onChange={(e) => setCity(e.target.value)}
                                    className="w-full px-3 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-brand-accent"
                                />
                            </div>
                            <div>
                                <label className="block font-medium text-neutral-600 mb-1">State</label>
                                <input
                                    type="text"
                                    value={stateName}
                                    onChange={(e) => setStateName(e.target.value)}
                                    className="w-full px-3 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-brand-accent"
                                />
                            </div>
                            <div className="col-span-2 sm:col-span-1">
                                <label className="block font-medium text-neutral-600 mb-1">PIN Code</label>
                                <input
                                    type="text"
                                    maxLength={6}
                                    value={pincode}
                                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                                    className="w-full px-3 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-brand-accent"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block font-medium text-neutral-600 mb-1">
                                Event Date / Special Note (optional)
                            </label>
                            <input
                                type="text"
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="e.g. Need by Dec 24 morning, custom ribbon message..."
                                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-brand-accent"
                            />
                        </div>
                    </div>

                    {/* Summary */}
                    <div className="lg:col-span-5 space-y-4">
                        <div className="rounded-2xl border border-brand-border bg-brand-soft/40 p-5 space-y-3 text-xs">
                            <h2 className="font-serif text-base font-semibold text-neutral-900">
                                Order Summary
                            </h2>
                            <div className="divide-y divide-brand-border/60">
                                {items.map((it) => (
                                    <div
                                        key={`${it.product.id}-${it.selectedVariant.size}-${it.selectedVariant.category}`}
                                        className="py-2.5 flex justify-between gap-2"
                                    >
                                        <div>
                                            <div className="font-medium text-neutral-900">
                                                {it.quantity}x {it.product.name}
                                            </div>
                                            <div className="text-neutral-500">
                                                {it.selectedVariant.category} • {it.selectedVariant.size}
                                            </div>
                                        </div>
                                        <span className="font-semibold text-brand-primary shrink-0">
                                            ₹{it.selectedVariant.price * it.quantity}
                                        </span>
                                    </div>
                                ))}
                            </div>
                            <div className="pt-2 border-t border-brand-border flex items-center justify-between text-sm font-semibold text-brand-primary">
                                <span>Total Estimate</span>
                                <span>₹{totalPrice}</span>
                            </div>

                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full py-3 rounded-full bg-brand-accent text-white text-xs font-semibold uppercase tracking-wider hover:bg-brand-primary transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-50"
                            >
                                <MessageCircle className="w-4 h-4" />
                                {submitting ? 'Saving Order...' : 'Place Order & Open WhatsApp'}
                            </button>
                            {!user && (
                                <p className="text-[11px] text-center text-neutral-500">
                                    Auto-creates your order tracking account with password{' '}
                                    <strong>{DEFAULT_CUSTOMER_PASSWORD}</strong>
                                </p>
                            )}
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}
