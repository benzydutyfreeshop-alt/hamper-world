'use client';

import { Tag, Star, Crown, Gem } from 'lucide-react';
import Link from 'next/link';
import { useEventSafe } from '@/context/EventContext';

const bundles = [
    {
        id: 'budget',
        name: 'Sweet Start',
        priceRange: 'Under ₹500',
        icon: Tag,
        color: 'emerald',
        gradient: 'from-emerald-400 to-teal-500',
    },
    {
        id: 'popular',
        name: 'Love Express',
        priceRange: '₹500 - ₹1K',
        icon: Star,
        color: 'blue',
        gradient: 'from-blue-400 to-indigo-500',
    },
    {
        id: 'premium',
        name: 'Premium',
        priceRange: '₹1K - ₹2K',
        icon: Crown,
        color: 'purple',
        gradient: 'from-purple-400 to-pink-500',
    },
    {
        id: 'luxury',
        name: 'Luxury',
        priceRange: '₹2K+',
        icon: Gem,
        color: 'rose',
        gradient: 'from-rose-400 to-red-500',
    },
];

export function PriceBundleFilter() {
    const { isEventActive, currentEvent } = useEventSafe();

    // Only show during Valentine's event
    if (!isEventActive || !currentEvent?.id?.includes('valentine')) {
        return null;
    }

    return (
        <section className="py-6 md:py-12 px-4">
            <div className="container mx-auto max-w-6xl">
                {/* Header - Smaller on mobile */}
                <div className="text-center mb-4 md:mb-8">
                    <h2 className="text-lg md:text-3xl font-bold text-gray-900 mb-1 md:mb-2">
                        Shop by Budget
                    </h2>
                    <p className="text-gray-600 text-xs md:text-base hidden md:block">
                        Perfect gifts for every budget
                    </p>
                </div>

                {/* Bundle Cards - Single Row on Mobile (4 columns) */}
                <div className="grid grid-cols-4 gap-2 md:gap-4">
                    {bundles.map((bundle) => {
                        const Icon = bundle.icon;
                        return (
                            <Link
                                key={bundle.id}
                                href={`/collection/valentines?bundle=${bundle.id}`}
                                className="group relative overflow-hidden rounded-xl md:rounded-2xl p-2 md:p-6 text-white transition-all duration-300 hover:scale-105 hover:shadow-2xl"
                            >
                                {/* Gradient Background */}
                                <div className={`absolute inset-0 bg-gradient-to-br ${bundle.gradient}`} />

                                {/* Shimmer Effect */}
                                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                                </div>

                                {/* Content */}
                                <div className="relative z-10 text-center">
                                    {/* Icon - Smaller on mobile */}
                                    <div className="w-8 h-8 md:w-12 md:h-12 bg-white/20 rounded-lg md:rounded-xl flex items-center justify-center mx-auto mb-1 md:mb-4 group-hover:scale-110 transition-transform">
                                        <Icon className="w-4 h-4 md:w-6 md:h-6" />
                                    </div>

                                    {/* Text - Compact on mobile */}
                                    <h3 className="text-[10px] md:text-lg font-bold mb-0.5 md:mb-1 leading-tight">{bundle.name}</h3>
                                    <p className="text-white/80 text-[9px] md:text-sm">{bundle.priceRange}</p>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
