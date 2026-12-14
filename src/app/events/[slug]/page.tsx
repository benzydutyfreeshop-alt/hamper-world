"use client";

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
    ArrowLeft,
    Calendar,
    Clock,
    Sparkles,
    MessageCircle,
    Tag,
    CheckCircle2,
    Gift,
} from 'lucide-react';
import { useEventSafe } from '@/context/EventContext';
import { useCatalog } from '@/context/CatalogContext';
import { ProductCard } from '@/components/ProductCard';
import {
    getEventPhase,
    getCountdownParts,
    parseEventEnd,
    parseEventStart,
} from '@/lib/event-utils';
import { Product } from '@/types/products';

const BUNDLE_RANGES: Record<string, { min: number; max: number; label: string }> = {
    budget: { min: 0, max: 500, label: 'Under ₹500' },
    popular: { min: 500, max: 1000, label: '₹500 – ₹1,000' },
    premium: { min: 1000, max: 2000, label: '₹1,000 – ₹2,000' },
    luxury: { min: 2000, max: Infinity, label: '₹2,000+' },
};

function EventDetailContent() {
    const params = useParams();
    const searchParams = useSearchParams();
    const slug = String(params?.slug || '').toLowerCase();
    const isAdminPreview = searchParams.get('preview') === '1';
    const initialFor = searchParams.get('for');
    const initialBundle = searchParams.get('bundle');

    const { allEvents } = useEventSafe();
    const { products } = useCatalog();

    const [typeFilter, setTypeFilter] = useState<'all' | 'shop' | 'rental'>('all');
    const [forFilter, setForFilter] = useState<string | null>(initialFor);
    const [bundleFilter, setBundleFilter] = useState<string | null>(initialBundle);
    const [now, setNow] = useState<Date>(() => new Date());

    useEffect(() => {
        setForFilter(initialFor);
        setBundleFilter(initialBundle);
    }, [initialFor, initialBundle]);

    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const event = useMemo(
        () => allEvents.find((ev) => ev.id.toLowerCase() === slug) || null,
        [allEvents, slug]
    );

    const phase = event ? getEventPhase(event, now) : null;

    // Collect items assigned by featuredProducts OR matching eventTags
    const eventProducts = useMemo(() => {
        if (!event) return [] as Product[];
        const featuredSet = new Set(event.featuredProducts || []);
        const idLower = event.id.toLowerCase();
        const tagToken = idLower.includes('valentine')
            ? 'valentines'
            : idLower.includes('ramadan')
              ? 'ramadan'
              : idLower;

        const matching = products.filter((p) => {
            if (featuredSet.has(p.id)) return true;
            const tags = ((p as Product & { eventTags?: string[] }).eventTags || []).map((t) =>
                t.toLowerCase()
            );
            return tags.includes(idLower) || tags.includes(tagToken);
        });

        // Order explicitly featured items first
        const orderedFeatured = (event.featuredProducts || [])
            .map((id) => matching.find((p) => p.id === id))
            .filter((p): p is Product => Boolean(p));
        const remaining = matching.filter((p) => !featuredSet.has(p.id));
        const combined = [...orderedFeatured, ...remaining];

        // Fallback to featured storefront items if no items have been tagged yet
        return combined.length > 0 ? combined : products.slice(0, 6);
    }, [event, products]);

    const filteredProducts = useMemo(() => {
        return eventProducts.filter((product) => {
            if (typeFilter === 'shop' && product.itemType === 'rental') return false;
            if (typeFilter === 'rental' && product.itemType !== 'rental') return false;

            if (forFilter) {
                const vc = (product as Product & { valentineCategory?: string }).valentineCategory;
                if (vc && vc !== forFilter) return false;
            }

            if (bundleFilter && BUNDLE_RANGES[bundleFilter]) {
                const range = BUNDLE_RANGES[bundleFilter];
                const minPrice = product.variants.length
                    ? Math.min(...product.variants.map((v) => v.price))
                    : 0;
                if (minPrice < range.min || minPrice >= range.max) return false;
            }
            return true;
        });
    }, [eventProducts, typeFilter, forFilter, bundleFilter]);

    if (allEvents.length === 0) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center px-4">
                <div className="text-center text-sm text-neutral-500">Loading event page...</div>
            </div>
        );
    }

    if (!event) {
        return (
            <div className="min-h-screen bg-white py-20 px-4">
                <div className="container mx-auto max-w-lg text-center space-y-4">
                    <Gift className="w-10 h-10 text-[#C59B27] mx-auto" />
                    <h1 className="font-serif text-3xl font-bold text-neutral-900">Event Not Found</h1>
                    <p className="text-sm text-neutral-500">
                        This seasonal event page may have moved or is not published yet.
                    </p>
                    <Link
                        href="/events"
                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#8A6619] text-white text-xs font-semibold"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        View All Events
                    </Link>
                </div>
            </div>
        );
    }

    if (phase === 'draft' && !isAdminPreview) {
        return (
            <div className="min-h-screen bg-white py-20 px-4">
                <div className="container mx-auto max-w-lg text-center space-y-4 rounded-3xl border border-[#EADEC2] bg-[#FAF6EC]/60 p-8">
                    <Clock className="w-10 h-10 text-[#8A6619] mx-auto" />
                    <h1 className="font-serif text-3xl font-bold text-neutral-900">Coming Soon</h1>
                    <p className="text-sm text-neutral-600">
                        <strong className="text-neutral-900">{event.name}</strong> is currently being curated by our team. Check back soon or ask us directly on WhatsApp!
                    </p>
                    <div className="flex flex-wrap justify-center gap-3 pt-2">
                        <Link
                            href="/events"
                            className="px-5 py-2.5 rounded-full border border-[#EADEC2] bg-white text-xs font-semibold text-[#8A6619]"
                        >
                            All Events
                        </Link>
                        <a
                            href={`https://wa.me/919526689880?text=${encodeURIComponent(
                                `Hi Hamper World! Please notify me when ${event.name} launches.`
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="px-5 py-2.5 rounded-full bg-[#25D366] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                        >
                            <MessageCircle className="w-3.5 h-3.5" />
                            Notify Me on WhatsApp
                        </a>
                    </div>
                </div>
            </div>
        );
    }

    const isComingSoon = phase === 'coming_soon';
    const isEnded = phase === 'ended';
    const targetDate = isComingSoon
        ? parseEventStart(event.startDate)
        : parseEventEnd(event.endDate);
    const countdown = getCountdownParts(targetDate, now);

    const preBookUrl = `https://wa.me/919526689880?text=${encodeURIComponent(
        `Hi Hamper World! I would like to pre-reserve / get notified for *${event.name}* (Starts ${event.startDate}).`
    )}`;

    return (
        <div className="min-h-screen bg-white pb-20">
            {/* Event Themed Hero */}
            <section
                className="text-white relative overflow-hidden"
                style={{
                    background:
                        event.theme?.bannerBg ||
                        `linear-gradient(135deg, ${event.theme?.primaryColor || '#8A6619'} 0%, ${
                            event.theme?.accentColor || '#C59B27'
                        } 100%)`,
                }}
            >
                {event.heroOverride?.image && (
                    <Image
                        src={event.heroOverride.image}
                        alt={event.name}
                        fill
                        sizes="100vw"
                        className="object-cover opacity-20 mix-blend-overlay pointer-events-none"
                    />
                )}

                <div className="container mx-auto max-w-5xl px-4 py-10 sm:py-14 relative z-10">
                    <div className="flex items-center justify-between gap-3 mb-6">
                        <Link
                            href="/events"
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-white/90 hover:text-white bg-white/15 px-3 py-1.5 rounded-full backdrop-blur-xs"
                        >
                            <ArrowLeft className="w-3.5 h-3.5" />
                            All Events
                        </Link>

                        <div className="flex items-center gap-2">
                            {isAdminPreview && phase === 'draft' && (
                                <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-amber-300 text-neutral-900">
                                    Draft Preview
                                </span>
                            )}
                            {phase === 'live' && (
                                <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 inline-flex items-center gap-1">
                                    <Sparkles className="w-3 h-3" />
                                    Live Now
                                </span>
                            )}
                            {isComingSoon && (
                                <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#FAF6EC] text-[#8A6619] inline-flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    Coming Soon
                                </span>
                            )}
                            {isEnded && (
                                <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-white/90 text-neutral-800">
                                    Past Showcase
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="text-center max-w-2xl mx-auto space-y-3">
                        {event.discountPercent > 0 && (
                            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/20 backdrop-blur-xs text-xs font-bold tracking-wider uppercase">
                                <Tag className="w-3.5 h-3.5" />
                                {isComingSoon
                                    ? `Early-Bird ${event.discountPercent}% Offer`
                                    : `${event.discountPercent}% OFF Collection`}
                            </span>
                        )}

                        <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold leading-tight">
                            {event.name}
                        </h1>

                        <p className="text-sm sm:text-base text-white/90">
                            {event.heroOverride?.headline || event.banner?.text}
                        </p>
                        {event.heroOverride?.tagline && (
                            <p className="text-xs sm:text-sm text-white/80">
                                {event.heroOverride.tagline}
                            </p>
                        )}

                        <div className="inline-flex items-center gap-2 text-xs text-white/85 pt-1">
                            <Calendar className="w-3.5 h-3.5" />
                            <span>
                                {event.startDate} → {event.endDate}
                            </span>
                        </div>

                        {/* Live / Coming Soon Countdown */}
                        {!isEnded && (
                            <div className="pt-4">
                                <p className="text-[11px] uppercase tracking-widest text-white/80 font-semibold mb-2">
                                    {isComingSoon ? 'Launching In' : 'Offer Ends In'}
                                </p>
                                <div className="grid grid-cols-4 gap-2 max-w-xs mx-auto">
                                    {[
                                        { label: 'Days', val: countdown.days },
                                        { label: 'Hrs', val: countdown.hours },
                                        { label: 'Min', val: countdown.minutes },
                                        { label: 'Sec', val: countdown.seconds },
                                    ].map((cell) => (
                                        <div
                                            key={cell.label}
                                            className="rounded-xl bg-white/15 border border-white/25 py-2.5 px-2 backdrop-blur-xs"
                                        >
                                            <div className="text-lg sm:text-xl font-bold leading-none">
                                                {String(cell.val).padStart(2, '0')}
                                            </div>
                                            <div className="text-[10px] uppercase tracking-wider text-white/80 mt-1">
                                                {cell.label}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            <div className="container mx-auto max-w-6xl px-4 py-8 space-y-8">
                {/* Coming Soon Pre-Book Banner */}
                {isComingSoon && (
                    <div className="rounded-2xl border border-[#EADEC2] bg-[#FAF6EC] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#8A6619]">
                                <CheckCircle2 className="w-4 h-4" />
                                Early Pre-Booking &amp; Bulk Inquiries Open
                            </div>
                            <p className="text-xs sm:text-sm text-neutral-700">
                                Reserve custom hampers, corporate boxes, or event setups ahead of {event.startDate}.
                            </p>
                        </div>
                        <a
                            href={preBookUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#25D366] text-white text-xs font-semibold hover:bg-[#20bd5a] transition-colors shrink-0 shadow-xs"
                        >
                            <MessageCircle className="w-4 h-4" />
                            Notify / Pre-Reserve on WhatsApp
                        </a>
                    </div>
                )}

                {/* Filter Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                        {[
                            { id: 'all' as const, label: `All (${eventProducts.length})` },
                            { id: 'shop' as const, label: 'Hampers & Gifts' },
                            { id: 'rental' as const, label: 'Event Rentals' },
                        ].map((chip) => (
                            <button
                                key={chip.id}
                                type="button"
                                onClick={() => setTypeFilter(chip.id)}
                                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap transition-colors ${
                                    typeFilter === chip.id
                                        ? 'bg-[#8A6619] text-white border-[#8A6619]'
                                        : 'bg-white text-neutral-700 border-[#EADEC2] hover:bg-[#FAF6EC]'
                                }`}
                            >
                                {chip.label}
                            </button>
                        ))}
                    </div>

                    {(forFilter || bundleFilter) && (
                        <button
                            type="button"
                            onClick={() => {
                                setForFilter(null);
                                setBundleFilter(null);
                            }}
                            className="text-xs font-semibold text-[#8A6619] hover:underline"
                        >
                            Clear filter ({forFilter || BUNDLE_RANGES[bundleFilter || '']?.label})
                        </button>
                    )}
                </div>

                {/* Curated Grid */}
                <div>
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="font-serif text-xl sm:text-2xl font-bold text-neutral-900">
                            {isComingSoon ? 'Sneak Peek Lineup' : `${event.name} Picks`}
                        </h2>
                        <span className="text-xs text-neutral-500">
                            {filteredProducts.length} item{filteredProducts.length === 1 ? '' : 's'}
                        </span>
                    </div>

                    {filteredProducts.length === 0 ? (
                        <div className="rounded-2xl border border-[#EADEC2] bg-[#FAF6EC]/40 p-10 text-center space-y-3">
                            <p className="text-sm text-neutral-700 font-medium">
                                No items match that filter yet.
                            </p>
                            <button
                                type="button"
                                onClick={() => {
                                    setTypeFilter('all');
                                    setForFilter(null);
                                    setBundleFilter(null);
                                }}
                                className="px-5 py-2 rounded-full bg-[#8A6619] text-white text-xs font-semibold"
                            >
                                Show All Event Items
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                            {filteredProducts.map((product) => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function DedicatedEventPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-white flex items-center justify-center text-sm text-neutral-500">
                    Loading event...
                </div>
            }
        >
            <EventDetailContent />
        </Suspense>
    );
}
