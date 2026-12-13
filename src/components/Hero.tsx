"use client";

import Link from 'next/link';
import { useEventSafe } from '@/context/EventContext';
import { ArrowRight } from 'lucide-react';

export function Hero() {
    const { currentEvent, isEventActive } = useEventSafe();

    const headline = isEventActive && currentEvent?.heroOverride?.headline
        ? currentEvent.heroOverride.headline
        : "Thoughtful Hampers & Event Styling";

    const tagline = isEventActive && currentEvent?.heroOverride?.tagline
        ? currentEvent.heroOverride.tagline
        : "Hamper World • Pure White & Warm Gold";

    return (
        <section className="bg-white pt-6 pb-8 md:py-12">
            <div className="container mx-auto px-4">
                <div className="rounded-3xl bg-brand-soft border border-brand-border px-6 py-10 md:px-12 md:py-16 text-center max-w-5xl mx-auto">
                    <span className="inline-block text-xs font-semibold uppercase tracking-[0.22em] text-brand-primary mb-3">
                        {tagline}
                    </span>

                    <h1 className="text-3xl sm:text-4xl md:text-6xl font-serif font-normal text-neutral-900 leading-tight max-w-2xl mx-auto mb-4">
                        {headline}
                    </h1>

                    <p className="mx-auto max-w-xl text-sm md:text-base text-neutral-600 leading-relaxed mb-8">
                        Acrylic, wooden &amp; metal hampers, Korean cute gifts, die-cast metal cars, and curated Bride to Be, Groom to Be &amp; Anniversary event rentals.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                        <Link
                            href="/workshop"
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-brand-accent px-7 py-3 text-xs font-semibold uppercase tracking-widest text-white hover:bg-brand-primary transition-colors shadow-sm"
                        >
                            Hamper Workshop
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                        <Link
                            href="/rentals"
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-brand-border bg-white px-7 py-3 text-xs font-semibold uppercase tracking-widest text-brand-primary hover:border-brand-accent transition-colors"
                        >
                            Pick Event Rentals
                        </Link>
                        <Link
                            href="/collection/all"
                            className="w-full sm:w-auto inline-flex items-center justify-center px-5 py-3 text-xs font-medium uppercase tracking-widest text-neutral-600 hover:text-neutral-900 transition-colors"
                        >
                            Full Catalog
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}
