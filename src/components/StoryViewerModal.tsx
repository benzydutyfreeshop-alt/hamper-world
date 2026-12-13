"use client";

import { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { X, ChevronLeft, ChevronRight, ArrowUpRight } from 'lucide-react';
import type { StoryGroup } from '@/lib/catalog-store';

interface StoryViewerModalProps {
    stories: StoryGroup[];
    initialStoryIndex: number;
    durationSec: number;
    onMarkSeen: (story: StoryGroup) => void;
    onClose: () => void;
}

export function StoryViewerModal({
    stories,
    initialStoryIndex,
    durationSec,
    onMarkSeen,
    onClose,
}: StoryViewerModalProps) {
    const [storyIdx, setStoryIdx] = useState(initialStoryIndex);
    const [slideIdx, setSlideIdx] = useState(0);
    const [progress, setProgress] = useState(0);
    const [isPaused, setIsPaused] = useState(false);

    const touchStartX = useRef<number | null>(null);
    const currentStory = stories[storyIdx];
    const currentSlide = currentStory?.slides[slideIdx];
    const durationMs = Math.max(2000, (durationSec || 4) * 1000);

    // Mark seen when reaching the last slide of the current story
    useEffect(() => {
        if (!currentStory) return;
        if (slideIdx >= currentStory.slides.length - 1) {
            onMarkSeen(currentStory);
        }
    }, [currentStory, slideIdx, onMarkSeen]);

    const goNext = useCallback(() => {
        if (!currentStory) {
            onClose();
            return;
        }
        if (slideIdx < currentStory.slides.length - 1) {
            setSlideIdx((s) => s + 1);
            setProgress(0);
            return;
        }
        onMarkSeen(currentStory);
        if (storyIdx < stories.length - 1) {
            setStoryIdx((i) => i + 1);
            setSlideIdx(0);
            setProgress(0);
        } else {
            onClose();
        }
    }, [currentStory, slideIdx, storyIdx, stories.length, onMarkSeen, onClose]);

    const goPrev = useCallback(() => {
        if (slideIdx > 0) {
            setSlideIdx((s) => s - 1);
            setProgress(0);
            return;
        }
        if (storyIdx > 0) {
            const prevStory = stories[storyIdx - 1];
            setStoryIdx((i) => i - 1);
            setSlideIdx(Math.max(0, prevStory.slides.length - 1));
            setProgress(0);
        } else {
            setProgress(0);
        }
    }, [slideIdx, storyIdx, stories]);

    // Auto-advance timer
    useEffect(() => {
        if (isPaused || !currentSlide) return;
        const tickMs = 50;
        const step = (tickMs / durationMs) * 100;

        const timer = setInterval(() => {
            setProgress((prev) => {
                if (prev + step >= 100) {
                    return 100;
                }
                return prev + step;
            });
        }, tickMs);

        return () => clearInterval(timer);
    }, [isPaused, currentSlide, durationMs]);

    // Trigger next slide when progress reaches 100
    useEffect(() => {
        if (progress >= 100) {
            goNext();
        }
    }, [progress, goNext]);

    // Keyboard navigation
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
            if (e.key === 'ArrowRight') goNext();
            if (e.key === 'ArrowLeft') goPrev();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose, goNext, goPrev]);

    if (!currentStory || !currentSlide) return null;

    const handleTouchStart = (e: React.TouchEvent) => {
        touchStartX.current = e.touches[0].clientX;
        setIsPaused(true);
    };

    const handleTouchEnd = (e: React.TouchEvent) => {
        setIsPaused(false);
        if (touchStartX.current === null) return;
        const diff = touchStartX.current - e.changedTouches[0].clientX;
        touchStartX.current = null;
        if (Math.abs(diff) > 45) {
            if (diff > 0) {
                // Swiped left -> next story
                onMarkSeen(currentStory);
                if (storyIdx < stories.length - 1) {
                    setStoryIdx((i) => i + 1);
                    setSlideIdx(0);
                    setProgress(0);
                } else {
                    onClose();
                }
            } else {
                // Swiped right -> previous story
                if (storyIdx > 0) {
                    setStoryIdx((i) => i - 1);
                    setSlideIdx(0);
                    setProgress(0);
                }
            }
        }
    };

    return (
        <div className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center sm:p-4 select-none">
            <div
                className="relative w-full h-full sm:max-w-[420px] sm:h-[88vh] sm:rounded-3xl overflow-hidden bg-neutral-950 shadow-2xl flex flex-col"
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
            >
                {/* Background Slide Image */}
                <Image
                    src={currentSlide.imageUrl}
                    alt={currentSlide.caption || currentStory.title}
                    fill
                    sizes="(max-width: 640px) 100vw, 420px"
                    className="object-cover"
                    priority
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/80 pointer-events-none" />

                {/* Top Progress Bars + Header */}
                <div className="relative z-20 p-3.5 pt-4 space-y-3">
                    <div className="flex gap-1.5">
                        {currentStory.slides.map((sl, idx) => {
                            const widthPct =
                                idx < slideIdx ? 100 : idx === slideIdx ? progress : 0;
                            return (
                                <div
                                    key={sl.id}
                                    className="flex-1 h-1 rounded-full bg-white/30 overflow-hidden"
                                >
                                    <div
                                        className="h-full bg-white transition-none"
                                        style={{ width: `${widthPct}%` }}
                                    />
                                </div>
                            );
                        })}
                    </div>

                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                            <div className="relative w-9 h-9 rounded-full overflow-hidden border border-[#C59B27] bg-white shrink-0">
                                <Image
                                    src={currentStory.coverImage}
                                    alt={currentStory.title}
                                    fill
                                    sizes="36px"
                                    className="object-cover"
                                />
                            </div>
                            <div className="min-w-0">
                                <div className="text-xs font-semibold text-white truncate">
                                    {currentStory.title}
                                </div>
                                <div className="text-[11px] text-white/70">
                                    {slideIdx + 1} / {currentStory.slides.length}
                                </div>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={onClose}
                            className="p-2 rounded-full bg-black/40 text-white hover:bg-black/60"
                            aria-label="Close story"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Tap Zones (Left / Hold / Right) */}
                <div
                    className="relative z-10 flex-1 flex"
                    onMouseDown={() => setIsPaused(true)}
                    onMouseUp={() => setIsPaused(false)}
                >
                    <button
                        type="button"
                        onClick={goPrev}
                        className="w-1/3 h-full focus:outline-none flex items-center justify-start pl-2 opacity-0 sm:hover:opacity-100 transition-opacity"
                        aria-label="Previous slide"
                    >
                        <span className="p-1.5 rounded-full bg-black/40 text-white hidden sm:inline-flex">
                            <ChevronLeft className="w-4 h-4" />
                        </span>
                    </button>
                    <button
                        type="button"
                        onClick={goNext}
                        className="w-2/3 h-full focus:outline-none flex items-center justify-end pr-2 opacity-0 sm:hover:opacity-100 transition-opacity"
                        aria-label="Next slide"
                    >
                        <span className="p-1.5 rounded-full bg-black/40 text-white hidden sm:inline-flex">
                            <ChevronRight className="w-4 h-4" />
                        </span>
                    </button>
                </div>

                {/* Bottom Caption & CTA */}
                <div className="relative z-20 p-5 pb-7 space-y-3">
                    {currentSlide.caption && (
                        <p className="text-sm text-white font-medium leading-snug drop-shadow">
                            {currentSlide.caption}
                        </p>
                    )}

                    {currentStory.ctaHref && (
                        <Link
                            href={currentStory.ctaHref}
                            onClick={() => {
                                onMarkSeen(currentStory);
                                onClose();
                            }}
                            className="w-full py-2.5 px-5 rounded-full bg-white text-neutral-900 text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 shadow-lg hover:bg-brand-soft transition-colors"
                        >
                            {currentStory.ctaLabel || 'View Collection'}
                            <ArrowUpRight className="w-4 h-4" />
                        </Link>
                    )}
                </div>
            </div>
        </div>
    );
}
