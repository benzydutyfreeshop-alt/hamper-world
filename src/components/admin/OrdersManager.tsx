'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
    Order,
    OrderStatus,
    PaymentStatus,
    COURIER_SERVICES,
    buildCourierTrackingUrl,
} from '@/types/orders';
import {
    PackageCheck,
    RefreshCw,
    Search,
    Truck,
    MapPin,
    Phone,
    Mail,
    CheckCircle2,
    Clock,
    ExternalLink,
    Save,
    MessageCircle,
    Sparkles,
} from 'lucide-react';

const STATUS_OPTIONS: OrderStatus[] = ['Confirmed', 'Packed', 'Dispatched', 'Delivered'];
const PAYMENT_OPTIONS: PaymentStatus[] = ['PENDING', 'PAID'];

const STATUS_BADGE: Record<OrderStatus, string> = {
    Confirmed: 'bg-amber-50 text-amber-800 border-amber-200',
    Packed: 'bg-blue-50 text-blue-800 border-blue-200',
    Dispatched: 'bg-purple-50 text-purple-800 border-purple-200',
    Delivered: 'bg-emerald-50 text-emerald-800 border-emerald-200',
};

interface DraftUpdate {
    status: OrderStatus;
    paymentStatus: PaymentStatus;
    courierName: string;
    trackingNumber: string;
    trackingUrl: string;
}

export function OrdersManager() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [savingId, setSavingId] = useState<string | null>(null);
    const [savedId, setSavedId] = useState<string | null>(null);
    const [error, setError] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<'ALL' | OrderStatus>('ALL');
    const [drafts, setDrafts] = useState<Record<string, DraftUpdate>>({});

    const fetchOrders = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await fetch('/api/orders?all=true', { cache: 'no-store' });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Failed to load orders');
            const list: Order[] = data.orders || [];
            setOrders(list);
            const initialDrafts: Record<string, DraftUpdate> = {};
            for (const o of list) {
                initialDrafts[o.id] = {
                    status: o.status,
                    paymentStatus: o.paymentStatus,
                    courierName: o.courierName || '',
                    trackingNumber: o.trackingNumber || '',
                    trackingUrl: o.trackingUrl || '',
                };
            }
            setDrafts(initialDrafts);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Unable to load orders');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const updateDraft = (orderId: string, patch: Partial<DraftUpdate>) => {
        setDrafts((prev) => ({
            ...prev,
            [orderId]: {
                ...prev[orderId],
                ...patch,
            },
        }));
    };

    const handleSaveOrder = async (order: Order) => {
        const draft = drafts[order.id];
        if (!draft) return;

        setSavingId(order.id);
        setError('');
        try {
            const resolvedUrl = buildCourierTrackingUrl(
                draft.courierName,
                draft.trackingNumber,
                draft.trackingUrl
            );

            const res = await fetch('/api/orders', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: order.id,
                    status: draft.status,
                    paymentStatus: draft.paymentStatus,
                    courierName: draft.courierName.trim() || undefined,
                    trackingNumber: draft.trackingNumber.trim() || undefined,
                    trackingUrl: resolvedUrl || undefined,
                }),
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                throw new Error(data.error || 'Failed to save order');
            }
            if (Array.isArray(data.orders)) {
                setOrders(data.orders);
            }
            setSavedId(order.id);
            setTimeout(() => setSavedId((curr) => (curr === order.id ? null : curr)), 2500);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Could not save order');
        } finally {
            setSavingId(null);
        }
    };

    const filteredOrders = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return orders.filter((o) => {
            if (statusFilter !== 'ALL' && o.status !== statusFilter) return false;
            if (!q) return true;
            return (
                o.orderNumber.toLowerCase().includes(q) ||
                o.customerName.toLowerCase().includes(q) ||
                o.phone.toLowerCase().includes(q) ||
                (o.email || '').toLowerCase().includes(q) ||
                (o.city || '').toLowerCase().includes(q)
            );
        });
    }, [orders, searchQuery, statusFilter]);

    const statusCounts = useMemo(() => {
        const counts: Record<string, number> = { ALL: orders.length };
        for (const s of STATUS_OPTIONS) counts[s] = 0;
        for (const o of orders) {
            counts[o.status] = (counts[o.status] || 0) + 1;
        }
        return counts;
    }, [orders]);

    return (
        <div className="space-y-5">
            {/* Header & Controls */}
            <div className="bg-white border border-[#EADEC2] rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h2 className="font-serif text-xl sm:text-2xl text-neutral-900 flex items-center gap-2">
                            <PackageCheck className="w-5 h-5 text-[#8A6619]" />
                            Customer Orders & Rentals
                        </h2>
                        <p className="text-xs text-neutral-500 mt-0.5">
                            Update order progress, payment status, and courier tracking shown live in customer accounts.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={fetchOrders}
                        disabled={loading}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#EADEC2] bg-[#FAF6EC] text-xs font-semibold text-[#8A6619] hover:bg-[#F3E9CE] transition-colors disabled:opacity-50"
                    >
                        <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                        Refresh
                    </button>
                </div>

                {/* Filter & Search */}
                <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                        {(['ALL', ...STATUS_OPTIONS] as const).map((status) => {
                            const active = statusFilter === status;
                            return (
                                <button
                                    key={status}
                                    type="button"
                                    onClick={() => setStatusFilter(status)}
                                    className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-colors ${
                                        active
                                            ? 'bg-[#8A6619] text-white border-[#8A6619]'
                                            : 'bg-white text-neutral-600 border-[#EADEC2] hover:bg-[#FAF6EC]'
                                    }`}
                                >
                                    {status === 'ALL' ? 'All' : status} ({statusCounts[status] ?? 0})
                                </button>
                            );
                        })}
                    </div>

                    <div className="relative w-full md:w-72">
                        <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search ID, name, phone..."
                            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#EADEC2] bg-[#FAF6EC]/40 focus:outline-none focus:border-[#8A6619]"
                        />
                    </div>
                </div>

                {error && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                        {error}
                    </div>
                )}
            </div>

            {/* Orders List */}
            {loading ? (
                <div className="bg-white border border-[#EADEC2] rounded-2xl p-10 text-center text-sm text-neutral-500">
                    Loading orders...
                </div>
            ) : filteredOrders.length === 0 ? (
                <div className="bg-white border border-[#EADEC2] rounded-2xl p-10 text-center space-y-2">
                    <PackageCheck className="w-8 h-8 text-[#C59B27] mx-auto" />
                    <p className="text-sm font-medium text-neutral-800">No matching orders found</p>
                    <p className="text-xs text-neutral-500">
                        Orders placed through /checkout will appear here automatically.
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredOrders.map((order) => {
                        const draft = drafts[order.id] || {
                            status: order.status,
                            paymentStatus: order.paymentStatus,
                            courierName: order.courierName || '',
                            trackingNumber: order.trackingNumber || '',
                            trackingUrl: order.trackingUrl || '',
                        };
                        const hasRentals = order.items?.some((item) => item.itemType === 'rental');
                        const trackingLink = buildCourierTrackingUrl(
                            draft.courierName,
                            draft.trackingNumber,
                            draft.trackingUrl
                        );
                        const cleanPhone = (order.phone || '').replace(/[^0-9]/g, '');
                        const whatsappUrl = cleanPhone
                            ? `https://wa.me/${cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone}?text=${encodeURIComponent(
                                  `Hi ${order.customerName}, update on your Hamper World order ${order.orderNumber}: Status is now ${draft.status}.`
                              )}`
                            : null;

                        return (
                            <div
                                key={order.id}
                                className="bg-white border border-[#EADEC2] rounded-2xl p-4 sm:p-5 shadow-xs space-y-4"
                            >
                                {/* Top Summary Bar */}
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-[#FAF6EC]">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-mono text-sm font-bold text-[#8A6619]">
                                            {order.orderNumber}
                                        </span>
                                        <span
                                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                                                STATUS_BADGE[order.status] || STATUS_BADGE.Confirmed
                                            }`}
                                        >
                                            {order.status}
                                        </span>
                                        <span
                                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                                                order.paymentStatus === 'PAID'
                                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                    : 'bg-neutral-50 text-neutral-600 border-neutral-200'
                                            }`}
                                        >
                                            {order.paymentStatus === 'PAID' ? (
                                                <CheckCircle2 className="w-3 h-3" />
                                            ) : (
                                                <Clock className="w-3 h-3" />
                                            )}
                                            {order.paymentStatus}
                                        </span>
                                        {hasRentals && (
                                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FAF6EC] text-[#8A6619] border border-[#EADEC2]">
                                                <Sparkles className="w-3 h-3" />
                                                Includes Rental
                                            </span>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-between sm:justify-end gap-4 text-xs text-neutral-500">
                                        <span>
                                            {new Date(order.createdAt).toLocaleDateString('en-IN', {
                                                day: 'numeric',
                                                month: 'short',
                                                year: 'numeric',
                                            })}
                                        </span>
                                        <span className="text-base font-serif font-bold text-neutral-900">
                                            ₹{Number(order.totalInr || 0).toLocaleString('en-IN')}
                                        </span>
                                    </div>
                                </div>

                                {/* Customer & Items Grid */}
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                    {/* Customer Info */}
                                    <div className="bg-[#FAF6EC]/50 border border-[#EADEC2]/70 rounded-xl p-3.5 space-y-2 text-xs text-neutral-700">
                                        <div className="flex items-center justify-between gap-2">
                                            <p className="font-semibold text-sm text-neutral-900">
                                                {order.customerName}
                                            </p>
                                            {whatsappUrl && (
                                                <a
                                                    href={whatsappUrl}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#25D366]/15 text-[#128C7E] font-medium hover:bg-[#25D366]/25 transition-colors"
                                                >
                                                    <MessageCircle className="w-3.5 h-3.5" />
                                                    WhatsApp
                                                </a>
                                            )}
                                        </div>
                                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-neutral-600">
                                            <span className="inline-flex items-center gap-1">
                                                <Phone className="w-3.5 h-3.5 text-[#8A6619]" />
                                                {order.phone}
                                            </span>
                                            {order.email && (
                                                <span className="inline-flex items-center gap-1">
                                                    <Mail className="w-3.5 h-3.5 text-[#8A6619]" />
                                                    {order.email}
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-start gap-1.5 text-neutral-600">
                                            <MapPin className="w-3.5 h-3.5 text-[#8A6619] shrink-0 mt-0.5" />
                                            <span>
                                                {[order.addressLine, order.city, order.state, order.pincode]
                                                    .filter(Boolean)
                                                    .join(', ')}
                                            </span>
                                        </div>
                                        {order.notes && (
                                            <p className="text-[11px] bg-white border border-[#EADEC2] rounded-lg px-2.5 py-1.5 text-neutral-600">
                                                <span className="font-semibold text-neutral-800">Note:</span>{' '}
                                                {order.notes}
                                            </p>
                                        )}
                                    </div>

                                    {/* Items Ordered */}
                                    <div className="bg-white border border-[#EADEC2]/70 rounded-xl p-3.5 space-y-2">
                                        <p className="text-[11px] uppercase tracking-wider font-semibold text-neutral-500">
                                            Items ({order.items?.length || 0})
                                        </p>
                                        <div className="divide-y divide-[#FAF6EC] max-h-36 overflow-y-auto pr-1">
                                            {(order.items || []).map((item, idx) => (
                                                <div
                                                    key={`${order.id}-${item.productId}-${idx}`}
                                                    className="py-1.5 flex items-center justify-between gap-2 text-xs"
                                                >
                                                    <div className="min-w-0">
                                                        <p className="font-medium text-neutral-800 truncate">
                                                            {item.quantity}x {item.name}
                                                        </p>
                                                        <p className="text-[11px] text-neutral-400">
                                                            {item.category}
                                                            {item.size ? ` • ${item.size}` : ''}
                                                            {item.itemType === 'rental' ? ' • Event Rental' : ''}
                                                        </p>
                                                    </div>
                                                    <span className="font-medium text-neutral-800 shrink-0">
                                                        ₹{(item.unitPrice * item.quantity).toLocaleString('en-IN')}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Fulfillment Editor */}
                                <div className="pt-2 border-t border-[#FAF6EC] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
                                    <div>
                                        <label className="block text-[11px] font-semibold text-neutral-500 uppercase tracking-wider mb-1">
                                            Order Status
                                        </label>
                                        <select
                                            value={draft.status}
                                            onChange={(e) =>
                                                updateDraft(order.id, { status: e.target.value as OrderStatus })
                                            }
                                            className="w-full px-3 py-2 text-xs rounded-xl border border-[#EADEC2] bg-white focus:outline-none focus:border-[#8A6619]"
                                        >
                                            {STATUS_OPTIONS.map((s) => (
                                                <option key={s} value={s}>
                                                    {s}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-[11px] font-semibold text-neutral-500 uppercase tracking-wider mb-1">
                                            Payment
                                        </label>
                                        <select
                                            value={draft.paymentStatus}
                                            onChange={(e) =>
                                                updateDraft(order.id, {
                                                    paymentStatus: e.target.value as PaymentStatus,
                                                })
                                            }
                                            className="w-full px-3 py-2 text-xs rounded-xl border border-[#EADEC2] bg-white focus:outline-none focus:border-[#8A6619]"
                                        >
                                            {PAYMENT_OPTIONS.map((p) => (
                                                <option key={p} value={p}>
                                                    {p}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-[11px] font-semibold text-neutral-500 uppercase tracking-wider mb-1">
                                            Courier Service
                                        </label>
                                        <select
                                            value={draft.courierName}
                                            onChange={(e) =>
                                                updateDraft(order.id, { courierName: e.target.value })
                                            }
                                            className="w-full px-3 py-2 text-xs rounded-xl border border-[#EADEC2] bg-white focus:outline-none focus:border-[#8A6619]"
                                        >
                                            <option value="">Select courier...</option>
                                            {COURIER_SERVICES.map((c) => (
                                                <option key={c} value={c}>
                                                    {c}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-[11px] font-semibold text-neutral-500 uppercase tracking-wider mb-1 flex items-center justify-between">
                                            <span>Tracking / AWB</span>
                                            {trackingLink && (
                                                <a
                                                    href={trackingLink}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-0.5 text-[#8A6619] hover:underline normal-case font-medium"
                                                >
                                                    Test <ExternalLink className="w-2.5 h-2.5" />
                                                </a>
                                            )}
                                        </label>
                                        <div className="relative">
                                            <Truck className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                                            <input
                                                type="text"
                                                value={draft.trackingNumber}
                                                onChange={(e) =>
                                                    updateDraft(order.id, { trackingNumber: e.target.value })
                                                }
                                                placeholder="AWB number"
                                                className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-[#EADEC2] bg-white focus:outline-none focus:border-[#8A6619]"
                                            />
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => handleSaveOrder(order)}
                                        disabled={savingId === order.id}
                                        className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#8A6619] text-white text-xs font-semibold hover:bg-[#725312] transition-colors disabled:opacity-50"
                                    >
                                        {savedId === order.id ? (
                                            <>
                                                <CheckCircle2 className="w-3.5 h-3.5" />
                                                Saved
                                            </>
                                        ) : (
                                            <>
                                                <Save className="w-3.5 h-3.5" />
                                                {savingId === order.id ? 'Saving...' : 'Save Update'}
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
