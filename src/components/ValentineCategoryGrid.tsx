'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEventSafe } from '@/context/EventContext';

const categories = [
    {
        id: 'him',
        name: 'For Him',
        image: '/images/icons/for-him.png',
        description: 'Gifts he\'ll love',
        bgGradient: 'bg-gradient-to-br from-blue-50 to-indigo-100',
        borderColor: 'border-blue-200',
        hoverBorder: 'hover:border-blue-400',
    },
    {
        id: 'her',
        name: 'For Her',
        image: '/images/icons/for-her.png',
        description: 'Make her smile',
        bgGradient: 'bg-gradient-to-br from-pink-50 to-rose-100',
        borderColor: 'border-pink-200',
        hoverBorder: 'hover:border-pink-400',
    },
    {
        id: 'couples',
        name: 'Couples',
        image: '/images/icons/couples.png',
        description: 'Perfect pairs',
        bgGradient: 'bg-gradient-to-br from-rose-50 to-red-100',
        borderColor: 'border-rose-200',
        hoverBorder: 'hover:border-rose-400',
    },
];

export function ValentineCategoryGrid() {
    const { isEventActive, currentEvent } = useEventSafe();

    // Only show during Valentine's event
    if (!isEventActive || !currentEvent?.id?.includes('valentine')) {
        return null;
    }

    return (
        <section className="py-10 px-4 bg-gradient-to-b from-pink-50/50 to-white">
            <div className="container mx-auto max-w-4xl">
                {/* Header */}
                <div className="text-center mb-8">
                    <span className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-gradient-to-r from-pink-100 to-rose-100 text-pink-600 rounded-full text-sm font-medium mb-3 shadow-sm">
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                        </svg>
                        Valentine&apos;s Special
                    </span>
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
                        Find the Perfect Gift
                    </h2>
                    <p className="text-gray-600 text-sm md:text-base">
                        Curated hampers for everyone you love
                    </p>
                </div>

                {/* Category Grid - Single Row */}
                <div className="grid grid-cols-3 gap-3 md:gap-6">
                    {categories.map((category) => (
                        <Link
                            key={category.id}
                            href={`/collection/valentines?for=${category.id}`}
                            className={`group relative ${category.bgGradient} rounded-2xl p-3 md:p-6 shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border-2 ${category.borderColor} ${category.hoverBorder} overflow-hidden`}
                        >
                            {/* Premium Sketch Icon */}
                            <div className="w-16 h-16 md:w-24 md:h-24 mx-auto mb-2 md:mb-4 relative overflow-hidden rounded-xl group-hover:scale-105 transition-all duration-300">
                                <Image
                                    src={category.image}
                                    alt={category.name}
                                    fill
                                    className="object-cover opacity-60 group-hover:opacity-80 transition-opacity duration-300"
                                    sizes="(max-width: 768px) 64px, 96px"
                                />
                            </div>

                            {/* Text */}
                            <h3 className="text-xs md:text-lg font-semibold text-gray-900 text-center mb-0.5 md:mb-1">
                                {category.name}
                            </h3>
                            <p className="text-xs md:text-sm text-gray-500 text-center hidden md:block">
                                {category.description}
                            </p>

                            {/* Shine Effect on Hover */}
                            <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
                                <div className="absolute -inset-full bg-gradient-to-r from-transparent via-white/40 to-transparent skew-x-12 opacity-0 group-hover:opacity-100 group-hover:translate-x-full transition-all duration-700" />
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}
