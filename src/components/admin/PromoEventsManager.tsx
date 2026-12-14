"use client";

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
    Plus,
    Pencil,
    Trash2,
    Save,
    X,
    Eye,
    Calendar,
    ExternalLink,
    Search,
    Clock,
    Check,
    Sparkles,
    Upload,
} from 'lucide-react';
import { useCatalog } from '@/context/CatalogContext';
import { useEventSafe } from '@/context/EventContext';
import {
    PromoEventItem,
    EventConfig,
    getEventPhase,
    slugifyEventId,
    EVENT_THEME_PRESETS,
} from '@/lib/event-utils';

export type PromoEvent = PromoEventItem;
export type PromoEventConfig = EventConfig;

const PHASE_BADGE = {
    live: { label: 'Live Now', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    coming_soon: { label: 'Coming Soon', cls: 'bg-[#FAF6EC] text-[#8A6619] border-[#EADEC2]' },
    ended: { label: 'Ended', cls: 'bg-neutral-100 text-neutral-600 border-neutral-200' },
    draft: { label: 'Draft / Hidden', cls: 'bg-neutral-100 text-neutral-500 border-neutral-200' },
} as const;

export function PromoEventsManager() {
    const { refreshEvents } = useEventSafe();
    const [eventConfig, setEventConfig] = useState<EventConfig | null>(null);
    const [loading, setLoading] = useState(true);
    const [editingEvent, setEditingEvent] = useState<PromoEventItem | null>(null);
    const [isCreating, setIsCreating] = useState(false);
    const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

    useEffect(() => {
        fetch('/api/events', { cache: 'no-store' })
            .then((r) => r.json())
            .then((data) => setEventConfig(data))
            .catch(() => console.error('Failed to load events'))
            .finally(() => setLoading(false));
    }, []);

    const saveEvents = async (updatedConfig: EventConfig) => {
        setSaveStatus('saving');
        try {
            const response = await fetch('/api/events', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedConfig),
            });
            const result = await response.json();
            if (!response.ok || !result.success) {
                setSaveStatus('error');
                return;
            }
            setEventConfig(updatedConfig);
            await refreshEvents();
            setSaveStatus('saved');
            setTimeout(() => setSaveStatus('idle'), 2000);
        } catch {
            setSaveStatus('error');
        }
    };

    const toggleEventActive = async (eventId: string) => {
        if (!eventConfig) return;
        const updated: EventConfig = {
            ...eventConfig,
            events: eventConfig.events.map((e) =>
                e.id === eventId ? { ...e, isActive: !e.isActive } : e
            ),
        };
        await saveEvents(updated);
    };

    const deleteEvent = async (eventId: string) => {
        if (!eventConfig) return;
        if (!confirm('Are you sure you want to delete this event?')) return;
        setSaveStatus('saving');
        try {
            await fetch(`/api/events?id=${encodeURIComponent(eventId)}`, { method: 'DELETE' });
            const updated: EventConfig = {
                ...eventConfig,
                events: eventConfig.events.filter((e) => e.id !== eventId),
            };
            setEventConfig(updated);
            await refreshEvents();
            setSaveStatus('saved');
            setTimeout(() => setSaveStatus('idle'), 2000);
        } catch {
            setSaveStatus('error');
        }
    };

    const createNewEvent = (): PromoEventItem => {
        const start = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        const end = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        const slug = `event-${Date.now().toString().slice(-5)}`;
        return {
            id: slug,
            name: 'New Seasonal Event',
            isActive: true,
            startDate: start,
            endDate: end,
            theme: {
                primaryColor: '#8A6619',
                accentColor: '#C59B27',
                lightBg: '#FAF6EC',
                bannerBg: 'linear-gradient(135deg, #8A6619 0%, #C59B27 100%)',
            },
            banner: {
                text: 'Special Seasonal Hampers — Explore Collection',
                link: `/events/${slug}`,
                dismissible: true,
            },
            discountPercent: 10,
            heroOverride: {
                headline: 'Handcrafted Seasonal Collection',
                tagline: 'Curated hampers & event setups for every celebration',
                image: '',
            },
            featuredProducts: [],
        };
    };

    const saveEvent = async (event: PromoEventItem) => {
        if (!eventConfig) return;
        const normalizedId = slugifyEventId(event.id || event.name);
        const finalEvent: PromoEventItem = {
            ...event,
            id: normalizedId,
            banner: {
                ...event.banner,
                link: event.banner.link?.trim() || `/events/${normalizedId}`,
            },
        };
        const exists = eventConfig.events.some((e) => e.id === finalEvent.id);
        const updated: EventConfig = {
            ...eventConfig,
            events: exists
                ? eventConfig.events.map((e) => (e.id === finalEvent.id ? finalEvent : e))
                : [...eventConfig.events, finalEvent],
        };
        await saveEvents(updated);
        setEditingEvent(null);
        setIsCreating(false);
    };

    if (loading) {
        return <div className="py-12 text-center text-xs text-neutral-500">Loading promo events...</div>;
    }

    return (
        <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <h2 className="font-serif text-lg sm:text-xl font-semibold text-neutral-900">
                        Seasonal Events &amp; Dedicated Pages
                    </h2>
                    <p className="text-xs text-neutral-500">
                        Manage Live, Coming Soon, and Draft event pages — each gets its own storefront URL under /events/[slug].
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    {saveStatus === 'saving' && <span className="text-xs text-neutral-500">Saving...</span>}
                    {saveStatus === 'saved' && <span className="text-xs text-emerald-700 font-medium">Saved</span>}
                    {saveStatus === 'error' && <span className="text-xs text-red-600 font-medium">Save failed</span>}
                    <Link
                        href="/events"
                        target="_blank"
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-full border border-brand-border bg-brand-soft text-xs font-semibold text-brand-primary hover:bg-brand-border/40"
                    >
                        <span>Events Hub</span>
                        <ExternalLink className="w-3 h-3" />
                    </Link>
                    <button
                        type="button"
                        onClick={() => {
                            setEditingEvent(createNewEvent());
                            setIsCreating(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brand-accent text-white text-xs font-semibold hover:bg-brand-primary transition-colors"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        Create Event
                    </button>
                </div>
            </div>

            {!eventConfig?.events?.length ? (
                <div className="rounded-2xl border border-brand-border bg-brand-soft/30 p-10 text-center text-xs text-neutral-500">
                    No seasonal events configured yet. Create your first Live or Coming Soon event page above.
                </div>
            ) : (
                <div className="space-y-3">
                    {eventConfig.events.map((event) => {
                        const phase = getEventPhase(event);
                        const badge = PHASE_BADGE[phase];
                        const assignedCount = event.featuredProducts?.length || 0;
                        const previewHref = `/events/${event.id}${phase === 'draft' ? '?preview=1' : ''}`;

                        return (
                            <div
                                key={event.id}
                                className={`rounded-2xl border p-4 sm:p-5 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                                    phase === 'live'
                                        ? 'border-emerald-300 bg-emerald-50/20'
                                        : phase === 'coming_soon'
                                          ? 'border-brand-accent bg-brand-soft/30'
                                          : 'border-brand-border'
                                }`}
                            >
                                <div className="space-y-1.5 min-w-0">
                                    <div className="flex items-center gap-2.5 flex-wrap">
                                        <span
                                            className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/10"
                                            style={{ background: event.theme?.bannerBg || event.theme?.primaryColor }}
                                        />
                                        <h3 className="font-serif text-base font-semibold text-neutral-900">
                                            {event.name}
                                        </h3>
                                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${badge.cls}`}>
                                            {badge.label}
                                        </span>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-500">
                                        <span className="inline-flex items-center gap-1">
                                            <Calendar className="w-3.5 h-3.5" />
                                            {event.startDate} → {event.endDate}
                                        </span>
                                        {event.discountPercent > 0 && (
                                            <span className="font-semibold text-brand-primary">
                                                {event.discountPercent}% off
                                            </span>
                                        )}
                                        <span className="font-mono text-[11px] text-neutral-600 bg-neutral-100 px-2 py-0.5 rounded-md">
                                            /events/{event.id}
                                        </span>
                                        <span className="text-[11px] text-neutral-500">
                                            {assignedCount} curated item{assignedCount === 1 ? '' : 's'}
                                        </span>
                                    </div>

                                    <div className="text-xs text-neutral-600 truncate">
                                        {event.heroOverride?.headline || event.banner?.text}
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                    <Link
                                        href={previewHref}
                                        target="_blank"
                                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-brand-border bg-white text-xs font-semibold text-brand-primary hover:bg-brand-soft transition-colors"
                                        title="Open dedicated event page"
                                    >
                                        <span>Open Page</span>
                                        <ExternalLink className="w-3.5 h-3.5" />
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => toggleEventActive(event.id)}
                                        className={`p-2 rounded-xl border text-xs transition-colors ${
                                            event.isActive
                                                ? 'bg-brand-soft border-brand-accent text-brand-primary'
                                                : 'bg-white border-neutral-200 text-neutral-500'
                                        }`}
                                        title={event.isActive ? 'Move to Draft / Hide' : 'Publish (Live or Coming Soon)'}
                                    >
                                        <Eye className="w-4 h-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setEditingEvent(event);
                                            setIsCreating(false);
                                        }}
                                        className="p-2 rounded-xl bg-brand-soft border border-brand-border text-brand-primary hover:border-brand-accent"
                                        title="Edit Event Builder"
                                    >
                                        <Pencil className="w-4 h-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => deleteEvent(event.id)}
                                        className="p-2 rounded-xl border border-neutral-200 text-neutral-400 hover:text-red-500 hover:border-red-200"
                                        title="Delete Event"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {editingEvent && (
                <EventModal
                    event={editingEvent}
                    isNew={isCreating}
                    onSave={saveEvent}
                    onCancel={() => {
                        setEditingEvent(null);
                        setIsCreating(false);
                    }}
                />
            )}
        </div>
    );
}

function EventModal({
    event,
    isNew,
    onSave,
    onCancel,
}: {
    event: PromoEventItem;
    isNew: boolean;
    onSave: (event: PromoEventItem) => Promise<void>;
    onCancel: () => void;
}) {
    const { products } = useCatalog();
    const [formData, setFormData] = useState<PromoEventItem>({
        ...event,
        heroOverride: { headline: '', tagline: '', image: '', ...(event.heroOverride || {}) },
        featuredProducts: event.featuredProducts || [],
    });
    const [slugEdited, setSlugEdited] = useState(!isNew);
    const [itemQuery, setItemQuery] = useState('');
    const [uploadingImg, setUploadingImg] = useState(false);

    const previewPhase = getEventPhase(formData);
    const phaseMeta = PHASE_BADGE[previewPhase];

    const selectedSet = useMemo(
        () => new Set(formData.featuredProducts || []),
        [formData.featuredProducts]
    );

    const filteredCatalog = useMemo(() => {
        const q = itemQuery.trim().toLowerCase();
        if (!q) return products;
        return products.filter(
            (p) =>
                p.name.toLowerCase().includes(q) ||
                p.variants.some((v) => v.category.toLowerCase().includes(q)) ||
                (p.itemType || 'shop').includes(q)
        );
    }, [products, itemQuery]);

    const toggleProduct = (productId: string) => {
        const curr = formData.featuredProducts || [];
        const next = curr.includes(productId)
            ? curr.filter((id) => id !== productId)
            : [...curr, productId];
        setFormData({ ...formData, featuredProducts: next });
    };

    const handleNameChange = (name: string) => {
        if (!slugEdited && isNew) {
            const nextId = slugifyEventId(name);
            setFormData({
                ...formData,
                name,
                id: nextId,
                banner: { ...formData.banner, link: `/events/${nextId}` },
            });
        } else {
            setFormData({ ...formData, name });
        }
    };

    const handleUploadHeroImage = async (file: File) => {
        setUploadingImg(true);
        try {
            const fd = new FormData();
            fd.append('file', file);
            const res = await fetch('/api/upload', { method: 'POST', body: fd });
            const data = await res.json();
            if (res.ok && data.url) {
                setFormData((prev) => ({
                    ...prev,
                    heroOverride: { ...(prev.heroOverride || {}), image: data.url },
                }));
            }
        } catch {
            // ignore silently
        } finally {
            setUploadingImg(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="bg-white rounded-t-3xl sm:rounded-2xl border border-brand-border shadow-2xl w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto">
                <div className="p-4 sm:p-5 border-b border-brand-border flex items-center justify-between sticky top-0 bg-white z-10">
                    <div>
                        <h3 className="font-serif text-lg font-semibold text-neutral-900 flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-[#8A6619]" />
                            {isNew ? 'Create Event Page' : `Edit ${event.name}`}
                        </h3>
                        <p className="text-[11px] text-neutral-500 mt-0.5">
                            Public URL: <span className="font-mono text-[#8A6619]">/events/{formData.id}</span>
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${phaseMeta.cls}`}>
                            {phaseMeta.label}
                        </span>
                        <button
                            type="button"
                            onClick={onCancel}
                            className="p-2 rounded-full bg-neutral-100 text-neutral-600"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                <div className="p-4 sm:p-5 space-y-5 text-xs sm:text-sm">
                    {/* Name, URL Slug & Publish State */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-neutral-600 mb-1">
                                Event Name
                            </label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => handleNameChange(e.target.value)}
                                className="w-full px-3 py-2 rounded-xl border border-neutral-200 focus:outline-none focus:border-[#8A6619]"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-neutral-600 mb-1">
                                Page URL Slug
                            </label>
                            <input
                                type="text"
                                value={formData.id}
                                disabled={!isNew}
                                onChange={(e) => {
                                    setSlugEdited(true);
                                    const cleaned = slugifyEventId(e.target.value);
                                    setFormData({
                                        ...formData,
                                        id: cleaned,
                                        banner: { ...formData.banner, link: `/events/${cleaned}` },
                                    });
                                }}
                                className="w-full px-3 py-2 rounded-xl border border-neutral-200 font-mono text-xs disabled:bg-neutral-50"
                            />
                        </div>
                    </div>

                    {/* Dates & Discount & Publish Toggle */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-end">
                        <div>
                            <label className="block text-xs font-medium text-neutral-600 mb-1">
                                Start Date
                            </label>
                            <input
                                type="date"
                                value={formData.startDate}
                                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                className="w-full px-2.5 py-2 rounded-xl border border-neutral-200 text-xs"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-neutral-600 mb-1">
                                End Date
                            </label>
                            <input
                                type="date"
                                value={formData.endDate}
                                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                className="w-full px-2.5 py-2 rounded-xl border border-neutral-200 text-xs"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-neutral-600 mb-1">
                                Discount (%)
                            </label>
                            <input
                                type="number"
                                min={0}
                                max={90}
                                value={formData.discountPercent}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        discountPercent: Number(e.target.value) || 0,
                                    })
                                }
                                className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-xs"
                            />
                        </div>
                        <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-neutral-800 bg-[#FAF6EC] border border-[#EADEC2] rounded-xl px-3 py-2.5">
                            <input
                                type="checkbox"
                                checked={formData.isActive}
                                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                                className="w-4 h-4 accent-[#8A6619]"
                            />
                            Publish Page
                        </label>
                    </div>

                    {formData.isActive && previewPhase === 'coming_soon' && (
                        <div className="rounded-xl bg-[#FAF6EC] border border-[#EADEC2] px-3 py-2 text-xs text-[#8A6619] flex items-center gap-2">
                            <Clock className="w-4 h-4 shrink-0" />
                            <span>
                                Future start date detected — shoppers will see this under <strong>Coming Soon</strong> with a launch countdown &amp; WhatsApp pre-reserve.
                            </span>
                        </div>
                    )}

                    {/* Theme Presets */}
                    <div>
                        <label className="block text-xs font-medium text-neutral-600 mb-1.5">
                            Event Theme Style
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {EVENT_THEME_PRESETS.map((preset) => {
                                const selected = formData.theme?.primaryColor === preset.primaryColor;
                                return (
                                    <button
                                        key={preset.id}
                                        type="button"
                                        onClick={() =>
                                            setFormData({
                                                ...formData,
                                                theme: {
                                                    primaryColor: preset.primaryColor,
                                                    accentColor: preset.accentColor,
                                                    lightBg: preset.lightBg,
                                                    bannerBg: preset.bannerBg,
                                                },
                                            })
                                        }
                                        className={`p-2 rounded-xl border text-left transition-all ${
                                            selected ? 'border-[#8A6619] bg-[#FAF6EC]' : 'border-neutral-200 bg-white'
                                        }`}
                                    >
                                        <div
                                            className="h-4 rounded-md mb-1"
                                            style={{ background: preset.bannerBg }}
                                        />
                                        <span className="text-[11px] font-semibold text-neutral-800 block truncate">
                                            {preset.label}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Hero & Promo Copy */}
                    <div className="space-y-3 border-t border-neutral-100 pt-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-medium text-neutral-600 mb-1">
                                    Event Page Headline
                                </label>
                                <input
                                    type="text"
                                    value={formData.heroOverride?.headline || ''}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            heroOverride: {
                                                ...(formData.heroOverride || {}),
                                                headline: e.target.value,
                                            },
                                        })
                                    }
                                    placeholder="e.g. Blessings in Every Hamper"
                                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-xs"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-neutral-600 mb-1">
                                    Event Page Subtitle
                                </label>
                                <input
                                    type="text"
                                    value={formData.heroOverride?.tagline || ''}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            heroOverride: {
                                                ...(formData.heroOverride || {}),
                                                tagline: e.target.value,
                                            },
                                        })
                                    }
                                    placeholder="e.g. Curated festive boxes & setups"
                                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-xs"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-medium text-neutral-600 mb-1">
                                    Top Promo Banner Text
                                </label>
                                <input
                                    type="text"
                                    value={formData.banner.text}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            banner: { ...formData.banner, text: e.target.value },
                                        })
                                    }
                                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-xs"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-neutral-600 mb-1">
                                    Hero Image URL / Upload
                                </label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={formData.heroOverride?.image || ''}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                heroOverride: {
                                                    ...(formData.heroOverride || {}),
                                                    image: e.target.value,
                                                },
                                            })
                                        }
                                        placeholder="/images/events/..."
                                        className="flex-1 px-3 py-2 rounded-xl border border-neutral-200 text-xs"
                                    />
                                    <label className="px-3 py-2 rounded-xl border border-[#EADEC2] bg-[#FAF6EC] text-xs font-semibold text-[#8A6619] cursor-pointer inline-flex items-center gap-1 shrink-0">
                                        <Upload className="w-3.5 h-3.5" />
                                        {uploadingImg ? '...' : 'Upload'}
                                        <input
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={(e) => {
                                                const f = e.target.files?.[0];
                                                if (f) handleUploadHeroImage(f);
                                            }}
                                        />
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Assign Products & Rentals Picker */}
                    <div className="border-t border-neutral-100 pt-4 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                            <label className="text-xs font-semibold text-neutral-800">
                                Assign Hampers &amp; Rentals ({selectedSet.size} selected)
                            </label>
                            <div className="relative w-48">
                                <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    value={itemQuery}
                                    onChange={(e) => setItemQuery(e.target.value)}
                                    placeholder="Filter catalog..."
                                    className="w-full pl-8 pr-2.5 py-1.5 rounded-lg border border-neutral-200 text-xs"
                                />
                            </div>
                        </div>

                        <div className="max-h-48 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2 pr-1">
                            {filteredCatalog.map((item) => {
                                const checked = selectedSet.has(item.id);
                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => toggleProduct(item.id)}
                                        className={`flex items-center gap-2.5 p-2 rounded-xl border text-left transition-colors ${
                                            checked
                                                ? 'border-[#8A6619] bg-[#FAF6EC]'
                                                : 'border-neutral-200 bg-white hover:bg-neutral-50'
                                        }`}
                                    >
                                        <div className="relative w-9 h-9 rounded-lg overflow-hidden bg-neutral-100 shrink-0">
                                            <Image
                                                src={item.imageUrl}
                                                alt={item.name}
                                                fill
                                                sizes="36px"
                                                className="object-cover"
                                            />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="text-xs font-medium text-neutral-900 truncate">
                                                {item.name}
                                            </div>
                                            <div className="text-[10px] text-neutral-500">
                                                {item.itemType === 'rental' ? 'Event Rental' : 'Hamper / Gift'}
                                            </div>
                                        </div>
                                        <span
                                            className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                                                checked
                                                    ? 'bg-[#8A6619] border-[#8A6619] text-white'
                                                    : 'border-neutral-300 bg-white'
                                            }`}
                                        >
                                            {checked && <Check className="w-3 h-3" />}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Modal Footer */}
                    <div className="pt-3 border-t border-neutral-100 flex gap-3 sticky bottom-0 bg-white">
                        <button
                            type="button"
                            onClick={onCancel}
                            className="flex-1 py-2.5 rounded-full border border-neutral-200 text-xs font-semibold text-neutral-600"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={() => onSave(formData)}
                            className="flex-1 py-2.5 rounded-full bg-brand-accent text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-brand-primary transition-colors"
                        >
                            <Save className="w-3.5 h-3.5" />
                            Save Event Page
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
