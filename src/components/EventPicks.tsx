"use client";

import { useEventSafe } from '@/context/EventContext';
import { useCatalog } from '@/context/CatalogContext';
import { ProductCard } from './ProductCard';
import Link from 'next/link';
import { ArrowRight, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef } from 'react';

export function EventPicks() {
    const { currentEvent, isEventActive } = useEventSafe();
    const { products } = useCatalog();
    const scrollRef = useRef<HTMLDivElement>(null);

    // Don't render if no active event or no featured products
    if (!isEventActive || !currentEvent?.featuredProducts?.length) {
        return null;
    }

    // Get the featured products based on IDs from the event
    const featuredProducts = products.filter(
        p => currentEvent.featuredProducts?.includes(p.id)
    );

    if (featuredProducts.length === 0) {
        return null;
    }

    const scroll = (direction: 'left' | 'right') => {
        if (scrollRef.current) {
            const scrollAmount = 280;
            scrollRef.current.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth'
            });
        }
    };

    return (
        <section className="py-12 md:py-16 bg-brand-light overflow-hidden">
            <div className="container mx-auto px-4">
                {/* Section Header */}
                <div className="text-center mb-8 md:mb-12">
                    <div className="inline-flex items-center gap-2 mb-4">
                        <Sparkles className="w-5 h-5 text-brand-accent" />
                        <span className="text-sm font-bold tracking-[0.2em] text-brand-accent uppercase">
                            {currentEvent.name}
                        </span>
                        <Sparkles className="w-5 h-5 text-brand-accent" />
                    </div>
                    <h2 className="text-2xl md:text-4xl font-serif text-brand-primary mb-3 md:mb-4">
                        Special Picks for You
                    </h2>
                    <p className="text-brand-primary/60 text-sm md:text-base max-w-lg mx-auto">
                        Hand-curated hampers perfect for this special occasion
                    </p>
                </div>

                {/* Mobile: Horizontal Scroll with Navigation */}
                <div className="md:hidden relative">
                    {/* Scroll Buttons */}
                    <button
                        onClick={() => scroll('left')}
                        className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full shadow-lg flex items-center justify-center text-gray-600 hover:bg-white"
                        aria-label="Scroll left"
                    >
                        <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                        onClick={() => scroll('right')}
                        className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full shadow-lg flex items-center justify-center text-gray-600 hover:bg-white"
                        aria-label="Scroll right"
                    >
                        <ChevronRight className="w-5 h-5" />
                    </button>

                    {/* Scrollable Container */}
                    <div
                        ref={scrollRef}
                        className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-hide px-2"
                        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                    >
                        {featuredProducts.map((product) => (
                            <div
                                key={product.id}
                                className="flex-shrink-0 w-[260px] snap-start"
                            >
                                <ProductCard product={product} />
                            </div>
                        ))}
                    </div>

                    {/* Scroll Indicator Dots */}
                    <div className="flex justify-center gap-1.5 mt-4">
                        {featuredProducts.map((_, index) => (
                            <div
                                key={index}
                                className="w-2 h-2 rounded-full bg-brand-primary/20"
                            />
                        ))}
                    </div>
                </div>

                {/* Desktop: Grid Layout */}
                <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
                    {featuredProducts.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>

                {/* CTA Button */}
                <div className="text-center mt-8 md:mt-0">
                    <Link
                        href={`/events/${currentEvent.id}`}
                        className="inline-flex items-center gap-2 bg-brand-primary text-white px-6 md:px-8 py-3 md:py-4 text-xs md:text-sm uppercase tracking-widest hover:bg-brand-dark transition-all duration-300 hover:shadow-lg rounded-lg md:rounded-none"
                    >
                        View Event Collection
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
            </div>
        </section>
    );
}
