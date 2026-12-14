"use client";

import Link from 'next/link';
import {
    Sparkles,
    Calendar,
    Clock,
    ArrowRight,
    MessageCircle,
    Gift,
    Archive,
} from 'lucide-react';
import { useEventSafe, Event } from '@/context/EventContext';
import { getCountdownParts, parseEventEnd, parseEventStart } from '@/lib/event-utils';

function EventHubCard({ event, mode }: { event: Event; mode: 'live' | 'coming_soon' | 'ended' }) {
    const startCountdown = getCountdownParts(parseEventStart(event.startDate));
    const endCountdown = getCountdownParts(parseEventEnd(event.endDate));
    const featuredCount = event.featuredProducts?.length || 0;

    return (
        <div className="rounded-2xl border border-[#EADEC2] bg-white overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col">
            <div
                className="p-5 sm:p-6 text-white relative"
                style={{
                    background:
                        event.theme?.bannerBg ||
                        `linear-gradient(135deg, ${event.theme?.primaryColor || '#8A6619'} 0%, ${
                            event.theme?.accentColor || '#C59B27'
                        } 100%)`,
                }}
            >
                <div className="flex items-center justify-between gap-2 mb-3">
                    {mode === 'live' && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700">
                            <Sparkles className="w-3 h-3" />
                            Live Now
                        </span>
                    )}
                    {mode === 'coming_soon' && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-[#FAF6EC] text-[#8A6619]">
                            <Clock className="w-3 h-3" />
                            {startCountdown.days > 0 ? `Starts in ${startCountdown.days} days` : 'Coming Soon'}
                        </span>
                    )}
                    {mode === 'ended' && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-white/90 text-neutral-700">
                            <Archive className="w-3 h-3" />
                            Past Event
                        </span>
                    )}

                    {event.discountPercent > 0 && mode !== 'ended' && (
                        <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-white/20 backdrop-blur-xs">
                            {mode === 'live'
                                ? `${event.discountPercent}% OFF`
                                : `${event.discountPercent}% Launch Offer`}
                        </span>
                    )}
                </div>

                <h2 className="font-serif text-xl sm:text-2xl font-bold">{event.name}</h2>
                <p className="text-xs sm:text-sm text-white/90 mt-1.5 leading-relaxed">
                    {event.heroOverride?.headline ||
                        event.banner?.text ||
                        'Curated hampers, gifts & event rental setups.'}
                </p>
            </div>

            <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4 bg-white">
                <div className="space-y-2 text-xs text-neutral-600">
                    <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-[#8A6619] shrink-0" />
                        <span>
                            {event.startDate} → {event.endDate}
                        </span>
                    </div>
                    {mode === 'live' && (
                        <p className="text-[11px] text-emerald-700 font-medium">
                            Ends in {endCountdown.days}d {endCountdown.hours}h • {featuredCount > 0 ? `${featuredCount} featured items` : 'Storewide collection'}
                        </p>
                    )}
                    {mode === 'coming_soon' && (
                        <p className="text-[11px] text-[#8A6619] font-medium">
                            {featuredCount > 0
                                ? `${featuredCount} sneak-peek items ready for pre-booking`
                                : 'Sneak peek & WhatsApp pre-reservation open'}
                        </p>
                    )}
                </div>

                <Link
                    href={`/events/${event.id}`}
                    className={`w-full py-2.5 px-4 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                        mode === 'live'
                            ? 'bg-[#8A6619] text-white hover:bg-[#725312]'
                            : mode === 'coming_soon'
                              ? 'bg-[#FAF6EC] text-[#8A6619] border border-[#EADEC2] hover:bg-[#F3E9CE]'
                              : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                    }`}
                >
                    <span>
                        {mode === 'live'
                            ? 'Open Event Collection'
                            : mode === 'coming_soon'
                              ? 'Preview & Pre-Reserve'
                              : 'View Event Inspiration'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                </Link>
            </div>
        </div>
    );
}

export default function EventsDirectoryPage() {
    const { liveEvents, upcomingEvents, pastEvents } = useEventSafe();
    const whatsappInquiryUrl = `https://wa.me/919526689880?text=${encodeURIComponent(
        'Hi Hamper World! I would like to inquire about seasonal event hampers & upcoming pre-bookings.'
    )}`;

    return (
        <div className="min-h-screen bg-white pb-20">
            {/* Hero */}
            <section className="bg-gradient-to-b from-[#FAF6EC] to-white border-b border-[#EADEC2]/70 py-10 sm:py-14 px-4">
                <div className="container mx-auto max-w-5xl text-center">
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white border border-[#EADEC2] text-[11px] font-semibold uppercase tracking-widest text-[#8A6619] mb-4">
                        <Sparkles className="w-3.5 h-3.5 text-[#C59B27]" />
                        Seasonal Calendar
                    </span>
                    <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-neutral-900">
                        Live &amp; Coming Events
                    </h1>
                    <p className="text-sm sm:text-base text-neutral-600 max-w-xl mx-auto mt-3">
                        Explore active festive collections and upcoming Hamper World drops open for early pre-booking.
                    </p>
                </div>
            </section>

            <div className="container mx-auto max-w-6xl px-4 py-8 sm:py-12 space-y-12">
                {/* Live Now */}
                {liveEvents.length > 0 && (
                    <section className="space-y-4">
                        <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                            <h2 className="font-serif text-2xl font-bold text-neutral-900">Live Now</h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {liveEvents.map((ev) => (
                                <EventHubCard key={ev.id} event={ev} mode="live" />
                            ))}
                        </div>
                    </section>
                )}

                {/* Coming Soon */}
                {upcomingEvents.length > 0 && (
                    <section className="space-y-4">
                        <div className="flex items-center gap-2">
                            <Clock className="w-5 h-5 text-[#8A6619]" />
                            <h2 className="font-serif text-2xl font-bold text-neutral-900">Coming Soon</h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {upcomingEvents.map((ev) => (
                                <EventHubCard key={ev.id} event={ev} mode="coming_soon" />
                            ))}
                        </div>
                    </section>
                )}

                {/* Empty Active / Upcoming State */}
                {liveEvents.length === 0 && upcomingEvents.length === 0 && (
                    <div className="rounded-3xl border border-[#EADEC2] bg-[#FAF6EC]/60 p-8 sm:p-12 text-center space-y-4 max-w-2xl mx-auto">
                        <Gift className="w-10 h-10 text-[#C59B27] mx-auto" />
                        <h2 className="font-serif text-2xl font-bold text-neutral-900">
                            New Seasonal Drops Coming Soon
                        </h2>
                        <p className="text-sm text-neutral-600">
                            We are curating our next festive &amp; celebration collection. Meanwhile, browse all hampers or custom build your own hamper in the Workshop.
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                            <Link
                                href="/products"
                                className="px-6 py-2.5 rounded-full bg-[#8A6619] text-white text-xs font-semibold hover:bg-[#725312] transition-colors"
                            >
                                Browse All Products
                            </Link>
                            <a
                                href={whatsappInquiryUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="px-6 py-2.5 rounded-full bg-[#25D366] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#20bd5a] transition-colors"
                            >
                                <MessageCircle className="w-4 h-4" />
                                Ask About Upcoming Dates
                            </a>
                        </div>
                    </div>
                )}

                {/* Past Events (Inspiration) */}
                {pastEvents.length > 0 && (
                    <section className="space-y-4 pt-4 border-t border-[#EADEC2]/70">
                        <div className="flex items-center justify-between gap-2">
                            <h2 className="font-serif text-xl font-semibold text-neutral-800 flex items-center gap-2">
                                <Archive className="w-4 h-4 text-neutral-500" />
                                Past Seasonal Collections
                            </h2>
                            <span className="text-xs text-neutral-500">Available on custom request</span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {pastEvents.map((ev) => (
                                <EventHubCard key={ev.id} event={ev} mode="ended" />
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
}
