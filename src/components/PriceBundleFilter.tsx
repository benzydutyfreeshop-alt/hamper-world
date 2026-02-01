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
        badge: 'Budget Friendly',
        color: 'emerald',
        gradient: 'from-emerald-400 to-teal-500',
    },
    {
        id: 'popular',
        name: 'Love Express',
        priceRange: '₹500 - ₹1,000',
        icon: Star,
        badge: 'Popular Choice',
        color: 'blue',
        gradient: 'from-blue-400 to-indigo-500',
    },
    {
        id: 'premium',
        name: 'Premium Romance',
        priceRange: '₹1,000 - ₹2,000',
        icon: Crown,
        badge: 'Best Value',
        color: 'purple',
        gradient: 'from-purple-400 to-pink-500',
    },
    {
        id: 'luxury',
        name: 'Ultimate Love',
        priceRange: '₹2,000+',
        icon: Gem,
        badge: 'Luxury',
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
        <section className="py-12 px-4">
            <div className="container mx-auto max-w-6xl">
                {/* Header */}
                <div className="text-center mb-8">
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
                        Shop by Budget
                    </h2>
                    <p className="text-gray-600">
                        Perfect gifts for every budget
                    </p>
                </div>

                {/* Bundle Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {bundles.map((bundle) => {
                        const Icon = bundle.icon;
                        return (
                            <Link
                                key={bundle.id}
                                href={`/collection/valentines?bundle=${bundle.id}`}
                                className="group relative overflow-hidden rounded-2xl p-6 text-white transition-all duration-300 hover:scale-105 hover:shadow-2xl"
                            >
                                {/* Gradient Background */}
                                <div className={`absolute inset-0 bg-gradient-to-br ${bundle.gradient}`} />

                                {/* Shimmer Effect */}
                                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                                </div>

                                {/* Content */}
                                <div className="relative z-10">
                                    {/* Badge */}
                                    <span className="inline-block px-2 py-0.5 bg-white/20 backdrop-blur-sm rounded-full text-xs font-medium mb-3">
                                        {bundle.badge}
                                    </span>

                                    {/* Icon */}
                                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                        <Icon className="w-6 h-6" />
                                    </div>

                                    {/* Text */}
                                    <h3 className="text-lg font-bold mb-1">{bundle.name}</h3>
                                    <p className="text-white/80 text-sm">{bundle.priceRange}</p>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
