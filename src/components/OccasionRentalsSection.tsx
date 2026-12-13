"use client";

import { useState } from 'react';
import { Calendar, MessageCircle, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useCatalog } from '@/context/CatalogContext';
import { ProductCard } from './ProductCard';

export function OccasionRentalsSection() {
    const { products, occasions } = useCatalog();
    const [activeOccasion, setActiveOccasion] = useState<string>(occasions[0]?.id || 'bride');
    const [eventDate, setEventDate] = useState('');

    const currentOccasionId = occasions.some((o) => o.id === activeOccasion)
        ? activeOccasion
        : occasions[0]?.id || 'bride';

    const matchingRentals = products.filter(
        (p) => p.itemType === 'rental' && p.occasions?.includes(currentOccasionId)
    );

    const matchingGifts = products
        .filter((p) => p.itemType !== 'rental' && p.occasions?.includes(currentOccasionId))
        .slice(0, 4);

    const activeMeta = occasions.find((o) => o.id === currentOccasionId) || {
        id: 'bride',
        title: 'Celebration',
        subtitle: '',
    };

    const handleWhatsAppRentalCheck = () => {
        const datePart = eventDate ? ` on ${eventDate}` : '';
        const message = encodeURIComponent(
            `Hello Hamper World! I am planning a "${activeMeta.title}" celebration${datePart} and would like to check availability for your Event Rentals and matching hampers.`
        );
        window.open(`https://wa.me/919526689880?text=${message}`, '_blank');
    };

    return (
        <section id="event-rentals" className="py-12 md:py-16 bg-white border-b border-brand-border/60">
            <div className="container mx-auto px-4 max-w-6xl">
                {/* Section Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                    <div>
                        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-primary">
                            Occasion Concierge
                        </span>
                        <h1 className="text-2xl md:text-4xl font-serif text-neutral-900 mt-1">
                            What are you celebrating?
                        </h1>
                        <p className="text-xs md:text-sm text-neutral-500 mt-1.5 max-w-xl">
                            Pick an event to view matching rental setups, props, and curated gift hampers accordingly.
                        </p>
                    </div>

                    {/* Optional Event Date + Quick WhatsApp Availability */}
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-brand-border bg-white text-xs text-neutral-700">
                            <Calendar className="w-3.5 h-3.5 text-brand-primary" />
                            <input
                                type="date"
                                value={eventDate}
                                onChange={(e) => setEventDate(e.target.value)}
                                aria-label="Event date"
                                className="bg-transparent focus:outline-none text-xs text-neutral-800"
                            />
                        </div>
                        <button
                            type="button"
                            onClick={handleWhatsAppRentalCheck}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-accent text-white text-xs font-semibold hover:bg-brand-primary transition-colors"
                        >
                            <MessageCircle className="w-3.5 h-3.5" />
                            Check Date
                        </button>
                    </div>
                </div>

                {/* Occasion Selector Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10">
                    {occasions.map((occasion) => {
                        const isActive = currentOccasionId === occasion.id;
                        return (
                            <button
                                key={occasion.id}
                                type="button"
                                onClick={() => setActiveOccasion(occasion.id)}
                                className={`text-left p-4 md:p-5 rounded-2xl border transition-all duration-200 ${
                                    isActive
                                        ? 'bg-brand-soft border-[1.5px] border-brand-accent shadow-sm'
                                        : 'bg-white border-neutral-200 hover:border-brand-border'
                                }`}
                            >
                                <div
                                    className={`font-serif text-base md:text-lg font-semibold ${
                                        isActive ? 'text-brand-primary' : 'text-neutral-900'
                                    }`}
                                >
                                    {occasion.title}
                                </div>
                                <p className="text-xs text-neutral-500 mt-1 leading-relaxed">
                                    {occasion.subtitle}
                                </p>
                            </button>
                        );
                    })}
                </div>

                {/* Matching Event Rentals */}
                <div className="mb-10">
                    <div className="flex items-baseline justify-between mb-5">
                        <div>
                            <span className="text-xs uppercase tracking-wider text-brand-primary font-semibold">
                                Event Rentals
                            </span>
                            <h2 className="text-lg md:text-2xl font-serif text-neutral-900">
                                {activeMeta.title} Setups &amp; Props
                            </h2>
                        </div>
                        <Link
                            href="/collection/rentals"
                            className="inline-flex items-center gap-1 text-xs font-medium text-brand-primary hover:text-brand-dark"
                        >
                            All Rentals
                            <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>

                    {matchingRentals.length === 0 ? (
                        <div className="py-10 text-center rounded-2xl border border-dashed border-brand-border bg-brand-soft/30 text-xs text-neutral-500">
                            No rentals tagged for {activeMeta.title} yet. Assign them in <Link href="/admin" className="text-brand-primary underline">Admin Studio</Link>.
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 md:gap-6">
                            {matchingRentals.map((product) => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    )}
                </div>

                {/* Matching Hampers & Gifts for this Occasion */}
                {matchingGifts.length > 0 && (
                    <div className="pt-8 border-t border-neutral-100">
                        <div className="flex items-baseline justify-between mb-5">
                            <div>
                                <span className="text-xs uppercase tracking-wider text-neutral-500 font-medium">
                                    Pairs Well With
                                </span>
                                <h3 className="text-lg md:text-xl font-serif text-neutral-900">
                                    Recommended Hampers &amp; Gifts for {activeMeta.title}
                                </h3>
                            </div>
                            <Link
                                href="/collection/all"
                                className="inline-flex items-center gap-1 text-xs font-medium text-brand-primary hover:text-brand-dark"
                            >
                                Browse All
                                <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 md:gap-6">
                            {matchingGifts.map((product) => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}
