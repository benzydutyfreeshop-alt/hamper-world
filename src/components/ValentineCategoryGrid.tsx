'use client';

import { Heart, User, Baby, Users } from 'lucide-react';
import Link from 'next/link';
import { useEventSafe } from '@/context/EventContext';

const categories = [
    {
        id: 'him',
        name: 'For Him',
        icon: User,
        description: 'Gifts he\'ll love',
        gradient: 'from-blue-500 to-indigo-600',
        bgColor: 'bg-blue-50',
        iconColor: 'text-blue-600',
    },
    {
        id: 'her',
        name: 'For Her',
        icon: Heart,
        description: 'Make her smile',
        gradient: 'from-pink-500 to-rose-600',
        bgColor: 'bg-pink-50',
        iconColor: 'text-pink-600',
    },
    {
        id: 'kids',
        name: 'For Kids',
        icon: Baby,
        description: 'Little surprises',
        gradient: 'from-amber-400 to-orange-500',
        bgColor: 'bg-amber-50',
        iconColor: 'text-amber-600',
    },
    {
        id: 'couples',
        name: 'Couples',
        icon: Users,
        description: 'Perfect pairs',
        gradient: 'from-rose-500 to-red-600',
        bgColor: 'bg-rose-50',
        iconColor: 'text-rose-600',
    },
];

export function ValentineCategoryGrid() {
    const { isEventActive, currentEvent } = useEventSafe();

    // Only show during Valentine's event
    if (!isEventActive || !currentEvent?.id?.includes('valentine')) {
        return null;
    }

    return (
        <section className="py-12 px-4 bg-gradient-to-b from-pink-50 to-white">
            <div className="container mx-auto max-w-6xl">
                {/* Header */}
                <div className="text-center mb-10">
                    <span className="inline-block px-4 py-1 bg-pink-100 text-pink-600 rounded-full text-sm font-medium mb-3">
                        💝 Valentine's Special
                    </span>
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                        Find the Perfect Gift
                    </h2>
                    <p className="text-gray-600 max-w-md mx-auto">
                        Curated hampers for everyone you love
                    </p>
                </div>

                {/* Category Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                    {categories.map((category) => {
                        const Icon = category.icon;
                        return (
                            <Link
                                key={category.id}
                                href={`/collection/valentines?for=${category.id}`}
                                className="group relative bg-white rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100"
                            >
                                {/* Icon Container */}
                                <div className={`w-16 h-16 ${category.bgColor} rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300`}>
                                    <Icon className={`w-8 h-8 ${category.iconColor}`} strokeWidth={1.5} />
                                </div>

                                {/* Text */}
                                <h3 className="text-lg font-semibold text-gray-900 text-center mb-1">
                                    {category.name}
                                </h3>
                                <p className="text-sm text-gray-500 text-center">
                                    {category.description}
                                </p>

                                {/* Hover Gradient Overlay */}
                                <div className={`absolute inset-0 bg-gradient-to-br ${category.gradient} opacity-0 group-hover:opacity-5 rounded-2xl transition-opacity duration-300`} />

                                {/* Arrow indicator */}
                                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <span className="text-gray-400">→</span>
                                </div>
                            </Link>
                        );
                    })}
                </div>

                {/* "This for you love" Badge Preview */}
                <div className="mt-10 text-center">
                    <div className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-full shadow-lg">
                        <Heart className="w-4 h-4 fill-current" />
                        <span className="font-medium">Add "This for you love" badge to any gift!</span>
                    </div>
                </div>
            </div>
        </section>
    );
}
