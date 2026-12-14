"use client";

import Link from 'next/link';
import { Calendar, Sparkles, Clock, ArrowRight } from 'lucide-react';
import { useEventSafe } from '@/context/EventContext';
import { getEventPhase, getCountdownParts, parseEventStart } from '@/lib/event-utils';

export function EventsStripSection() {
    const { liveEvents, upcomingEvents } = useEventSafe();
    const visibleEvents = [...liveEvents, ...upcomingEvents];

    if (visibleEvents.length === 0) {
        return null;
    }

    return (
        <section className="py-8 md:py-12 bg-white border-y border-brand-border/60">
            <div className="container mx-auto px-4 max-w-6xl">
                <div className="flex items-end justify-between gap-3 mb-5 md:mb-7">
                    <div>
                        <p className="text-[11px] uppercase tracking-[0.2em] text-brand-primary font-semibold flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-brand-accent" />
                            Seasonal &amp; Coming Events
                        </p>
                        <h2 className="font-serif text-xl sm:text-2xl md:text-3xl font-bold text-neutral-900 mt-1">
                            Events &amp; Upcoming Drops
                        </h2>
                    </div>
                    <Link
                        href="/events"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:text-brand-accent transition-colors shrink-0"
                    >
                        All Events
                        <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {visibleEvents.map((ev) => {
                        const phase = getEventPhase(ev);
                        const isLive = phase === 'live';
                        const countdown = getCountdownParts(parseEventStart(ev.startDate));
                        const count = ev.featuredProducts?.length || 0;

                        return (
                            <Link
                                key={ev.id}
                                href={`/events/${ev.id}`}
                                className="group rounded-2xl border border-brand-border bg-white overflow-hidden shadow-xs hover:shadow-md hover:border-brand-accent transition-all flex flex-col"
                            >
                                <div
                                    className="p-4 sm:p-5 text-white relative"
                                    style={{
                                        background:
                                            ev.theme?.bannerBg ||
                                            `linear-gradient(135deg, ${ev.theme?.primaryColor || '#8A6619'} 0%, ${
                                                ev.theme?.accentColor || '#C59B27'
                                            } 100%)`,
                                    }}
                                >
                                    <div className="flex items-center justify-between gap-2 mb-2.5">
                                        {isLive ? (
                                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700">
                                                Live Now
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/90 text-[#8A6619]">
                                                <Clock className="w-3 h-3" />
                                                {countdown.days > 0 ? `Coming in ${countdown.days}d` : 'Coming Soon'}
                                            </span>
                                        )}

                                        {ev.discountPercent > 0 && (
                                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/20 backdrop-blur-xs">
                                                {isLive ? `${ev.discountPercent}% OFF` : `${ev.discountPercent}% Launch Offer`}
                                            </span>
                                        )}
                                    </div>

                                    <h3 className="font-serif text-lg sm:text-xl font-bold leading-snug">
                                        {ev.name}
                                    </h3>
                                    <p className="text-xs text-white/85 mt-1 line-clamp-2">
                                        {ev.heroOverride?.tagline || ev.banner?.text || 'Curated hampers & event setups'}
                                    </p>
                                </div>

                                <div className="p-3.5 sm:p-4 bg-white flex items-center justify-between gap-2 text-xs mt-auto">
                                    <span className="inline-flex items-center gap-1.5 text-neutral-500">
                                        <Calendar className="w-3.5 h-3.5 text-brand-primary" />
                                        {ev.startDate} → {ev.endDate}
                                        {count > 0 ? ` • ${count} curated` : ''}
                                    </span>
                                    <span className="font-semibold text-brand-primary group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-1 shrink-0">
                                        {isLive ? 'Shop' : 'Preview'}
                                        <ArrowRight className="w-3.5 h-3.5" />
                                    </span>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
