"use client";

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Instagram, ArrowRight } from 'lucide-react';
import { useCatalog } from '@/context/CatalogContext';
import type { StoryGroup } from '@/lib/catalog-store';
import { ProductCard } from './ProductCard';
import { StoryViewerModal } from './StoryViewerModal';

const SEEN_STORAGE_KEY = 'hw_seen_stories_v1';

export function MinimalistHighlights() {
    const { products, categories, stories, storySettings } = useCatalog();
    const [activeKey, setActiveKey] = useState<string>('all');
    const [seenMap, setSeenMap] = useState<Record<string, string>>({});
    const [viewerState, setViewerState] = useState<{
        stories: StoryGroup[];
        startIndex: number;
    } | null>(null);

    // Load seen stories after mount so SSR and initial hydration always match
    useEffect(() => {
        try {
            const raw = localStorage.getItem(SEEN_STORAGE_KEY);
            if (raw) setSeenMap(JSON.parse(raw));
        } catch {}
    }, []);

    const handleMarkSeen = useCallback((story: StoryGroup) => {
        setSeenMap((prev) => {
            if (prev[story.id] === story.updatedAt) return prev;
            const next = { ...prev, [story.id]: story.updatedAt };
            try {
                localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify(next));
            } catch {}
            return next;
        });
    }, []);

    const isStorySeen = (story: StoryGroup) => seenMap[story.id] === story.updatedAt;

    // Filter visible story circles according to afterSeenMode
    const visibleStories =
        storySettings.afterSeenMode === 'remove'
            ? stories.filter((s) => s.slides.length > 0 && !isStorySeen(s))
            : [...stories.filter((s) => s.slides.length > 0)].sort(
                  (a, b) => Number(isStorySeen(a)) - Number(isStorySeen(b))
              );

    const featuredIds = ['rent-bride-1', 'kr-lamp-1', 'car-lambo-1', 'ac1', 'wd1', 'mt1'];

    const filteredProducts =
        activeKey === 'all'
            ? [
                  ...featuredIds
                      .map((id) => products.find((p) => p.id === id))
                      .filter((p): p is NonNullable<typeof p> => Boolean(p)),
                  ...products.filter((p) => !featuredIds.includes(p.id)),
              ].slice(0, 6)
            : products
                  .filter(
                      (p) =>
                          p.mainCategory === activeKey ||
                          (activeKey === 'rentals' && p.itemType === 'rental')
                  )
                  .slice(0, 8);

    const activeCat = categories.find((c) => c.id === activeKey);
    const activeLabel = activeKey === 'all' ? 'Curated Highlights' : activeCat?.name || activeKey;
    const activeSubtitle =
        activeKey === 'all' ? 'Full Collection' : activeCat?.subtitle || 'Explore Collection';
    const activeHref = activeKey === 'all' ? '/collection/all' : activeCat?.href || `/collection/${activeKey}`;

    return (
        <section className="bg-white border-b border-brand-border/60">
            {/* Instagram-Style Story Strip */}
            <div className="border-b border-neutral-100 py-4 md:py-5">
                <div className="container mx-auto px-4">
                    <div
                        className="flex items-start gap-4 md:gap-6 overflow-x-auto pb-1 justify-start md:justify-center"
                        style={{ scrollbarWidth: 'none' }}
                    >
                        {/* 1st Circle: Travels directly to Instagram */}
                        <a
                            href={storySettings.instagramUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex flex-col items-center gap-1.5 shrink-0 group"
                        >
                            <div className="relative p-[2px] rounded-full bg-gradient-to-tr from-[#C59B27] via-[#EAB308] to-[#8A6619] transition-transform duration-200 group-hover:scale-105">
                                <div className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-white p-[2px] flex items-center justify-center overflow-hidden">
                                    <div className="relative w-full h-full rounded-full overflow-hidden bg-white">
                                        <Image
                                            src="/images/logo.png"
                                            alt="Hamper World Instagram"
                                            fill
                                            sizes="64px"
                                            className="object-contain p-0.5"
                                        />
                                    </div>
                                </div>
                                <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-brand-accent text-white flex items-center justify-center ring-2 ring-white">
                                    <Instagram className="w-3 h-3" />
                                </span>
                            </div>
                            <span className="text-xs font-medium text-neutral-900 whitespace-nowrap">
                                Instagram
                            </span>
                        </a>

                        {/* Remaining Circles: Admin-Managed Auto-Swiping Stories */}
                        {visibleStories.map((story, idx) => {
                            const seen = isStorySeen(story);
                            return (
                                <button
                                    key={story.id}
                                    type="button"
                                    onClick={() =>
                                        setViewerState({
                                            stories: visibleStories,
                                            startIndex: idx,
                                        })
                                    }
                                    className="flex flex-col items-center gap-1.5 shrink-0 group focus:outline-none"
                                >
                                    <div
                                        className={`rounded-full transition-all duration-200 group-hover:scale-105 ${
                                            seen
                                                ? 'p-[2px] bg-transparent border border-neutral-200'
                                                : 'p-[2px] bg-gradient-to-tr from-[#C59B27] via-[#E5C158] to-[#8A6619]'
                                        }`}
                                    >
                                        <div className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-white p-[2px] overflow-hidden">
                                            <div className="relative w-full h-full rounded-full overflow-hidden bg-brand-soft">
                                                <Image
                                                    src={story.coverImage}
                                                    alt={story.title}
                                                    fill
                                                    sizes="64px"
                                                    className="object-cover"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    <span
                                        className={`text-xs whitespace-nowrap ${
                                            seen ? 'text-neutral-400' : 'text-neutral-800 font-medium'
                                        }`}
                                    >
                                        {story.title}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Clean Underline Category Tabs */}
            <div className="border-b border-neutral-100">
                <div className="container mx-auto px-4">
                    <div
                        className="flex items-center gap-6 overflow-x-auto text-xs md:text-sm justify-start md:justify-center"
                        style={{ scrollbarWidth: 'none' }}
                    >
                        <button
                            type="button"
                            onClick={() => setActiveKey('all')}
                            className={`py-3 whitespace-nowrap border-b-2 transition-colors ${
                                activeKey === 'all'
                                    ? 'border-brand-accent text-neutral-900 font-semibold'
                                    : 'border-transparent text-neutral-400 hover:text-neutral-800'
                            }`}
                        >
                            All
                        </button>
                        {categories.map((cat) => {
                            const isActive = activeKey === cat.id;
                            return (
                                <button
                                    key={cat.id}
                                    type="button"
                                    onClick={() => setActiveKey(cat.id)}
                                    className={`py-3 whitespace-nowrap border-b-2 transition-colors ${
                                        isActive
                                            ? 'border-brand-accent text-neutral-900 font-semibold'
                                            : 'border-transparent text-neutral-400 hover:text-neutral-800'
                                    }`}
                                >
                                    {cat.name === 'Event Rentals' ? 'Rentals' : cat.name}
                                </button>
                            );
                        })}
                        <Link
                            href="/workshop"
                            className="py-3 whitespace-nowrap border-b-2 border-transparent text-brand-primary font-medium hover:text-brand-dark"
                        >
                            Workshop
                        </Link>
                    </div>
                </div>
            </div>

            {/* Filtered Selection Grid */}
            <div className="container mx-auto px-4 py-10 md:py-14">
                <div className="flex items-baseline justify-between mb-6 md:mb-8">
                    <div>
                        <p className="text-xs uppercase tracking-[0.18em] text-brand-primary font-semibold">
                            {activeSubtitle}
                        </p>
                        <h2 className="text-2xl md:text-3xl font-serif text-neutral-900 mt-1">
                            {activeLabel}
                        </h2>
                    </div>
                    <Link
                        href={activeHref}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-primary hover:text-brand-dark transition-colors"
                    >
                        View All
                        <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                </div>

                {filteredProducts.length === 0 ? (
                    <div className="py-12 text-center rounded-2xl border border-dashed border-brand-border bg-brand-soft/30 text-xs text-neutral-500">
                        No items in this category yet. Add some from{' '}
                        <Link href="/admin" className="text-brand-primary underline">
                            Admin Studio
                        </Link>
                        .
                    </div>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 md:gap-6">
                        {filteredProducts.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                )}
            </div>

            {/* Full-Screen Auto-Swiping Story Viewer */}
            {viewerState && viewerState.stories.length > 0 && (
                <StoryViewerModal
                    stories={viewerState.stories}
                    initialStoryIndex={viewerState.startIndex}
                    durationSec={storySettings.slideDurationSec}
                    onMarkSeen={handleMarkSeen}
                    onClose={() => setViewerState(null)}
                />
            )}
        </section>
    );
}
