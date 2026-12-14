"use client";

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Plus, Trash2, Upload, ImageIcon, Save } from 'lucide-react';
import type { StoryGroup, StorySettings, StorySlide } from '@/lib/catalog-store';

interface StoriesManagerProps {
    stories: StoryGroup[];
    settings: StorySettings;
    onSaveStories: (stories: StoryGroup[], settings: StorySettings) => Promise<void>;
}

export function StoriesManager({
    stories,
    settings,
    onSaveStories,
}: StoriesManagerProps) {
    const [localSettings, setLocalSettings] = useState<StorySettings>(settings);
    const [localStories, setLocalStories] = useState<StoryGroup[]>(stories);
    const [galleryImages, setGalleryImages] = useState<string[]>([]);
    const [galleryTarget, setGalleryTarget] = useState<{ storyId: string; slideId: string } | null>(null);
    const [uploadingSlide, setUploadingSlide] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        setLocalSettings(settings);
        setLocalStories(stories);
    }, [settings, stories]);

    const loadGallery = async (storyId: string, slideId: string) => {
        if (galleryImages.length === 0) {
            try {
                const res = await fetch('/api/upload');
                const data = await res.json();
                if (Array.isArray(data.images)) setGalleryImages(data.images);
            } catch {}
        }
        setGalleryTarget({ storyId, slideId });
    };

    const handleSlideUpload = async (
        storyId: string,
        slideId: string,
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadingSlide(slideId);
        try {
            const fd = new FormData();
            fd.append('file', file);
            const res = await fetch('/api/upload', { method: 'POST', body: fd });
            const data = await res.json();
            if (res.ok && data.success) {
                updateSlide(storyId, slideId, { imageUrl: data.url }, true);
            }
        } finally {
            setUploadingSlide(null);
        }
    };

    const updateStory = (storyId: string, patch: Partial<StoryGroup>) => {
        setLocalStories((prev) =>
            prev.map((s) =>
                s.id === storyId ? { ...s, ...patch, updatedAt: new Date().toISOString() } : s
            )
        );
    };

    const updateSlide = (
        storyId: string,
        slideId: string,
        patch: Partial<StorySlide>,
        alsoUpdateCoverIfFirst = false
    ) => {
        setLocalStories((prev) =>
            prev.map((s) => {
                if (s.id !== storyId) return s;
                const nextSlides = s.slides.map((sl) =>
                    sl.id === slideId ? { ...sl, ...patch } : sl
                );
                const nextCover =
                    alsoUpdateCoverIfFirst && nextSlides[0]?.id === slideId && patch.imageUrl
                        ? patch.imageUrl
                        : s.coverImage;
                return {
                    ...s,
                    coverImage: nextCover,
                    slides: nextSlides,
                    updatedAt: new Date().toISOString(),
                };
            })
        );
    };

    const addSlide = (storyId: string) => {
        const newSlide: StorySlide = {
            id: `slide-${Date.now()}`,
            imageUrl: '/images/products/acrylic/1.png',
            caption: '',
        };
        setLocalStories((prev) =>
            prev.map((s) =>
                s.id === storyId
                    ? {
                          ...s,
                          slides: [...s.slides, newSlide],
                          updatedAt: new Date().toISOString(),
                      }
                    : s
            )
        );
    };

    const removeSlide = (storyId: string, slideId: string) => {
        setLocalStories((prev) =>
            prev.map((s) => {
                if (s.id !== storyId || s.slides.length <= 1) return s;
                const nextSlides = s.slides.filter((sl) => sl.id !== slideId);
                return {
                    ...s,
                    slides: nextSlides,
                    coverImage: nextSlides[0]?.imageUrl || s.coverImage,
                    updatedAt: new Date().toISOString(),
                };
            })
        );
    };

    const addStoryCircle = () => {
        const id = `story-${Date.now()}`;
        const next: StoryGroup = {
            id,
            title: 'New Story',
            coverImage: '/images/products/acrylic/1.png',
            ctaLabel: 'Shop Now',
            ctaHref: '/collection/all',
            updatedAt: new Date().toISOString(),
            slides: [
                {
                    id: `slide-${Date.now()}`,
                    imageUrl: '/images/products/acrylic/1.png',
                    caption: 'New arrival at Hamper World',
                },
            ],
        };
        setLocalStories((prev) => [...prev, next]);
    };

    const removeStoryCircle = (storyId: string) => {
        setLocalStories((prev) => prev.filter((s) => s.id !== storyId));
    };

    const handleSaveAll = async () => {
        setSaving(true);
        try {
            await onSaveStories(localStories, localSettings);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Top Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <h2 className="font-serif text-lg font-semibold text-neutral-900">
                        Instagram-Style Stories
                    </h2>
                    <p className="text-xs text-neutral-500">
                        First circle opens your Instagram page. Other circles play auto-swiping photo stories and disappear after viewing.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={addStoryCircle}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-brand-border bg-brand-soft text-brand-primary text-xs font-semibold"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        Add Story Circle
                    </button>
                    <button
                        type="button"
                        onClick={handleSaveAll}
                        disabled={saving}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brand-accent text-white text-xs font-semibold hover:bg-brand-primary transition-colors disabled:opacity-50"
                    >
                        <Save className="w-3.5 h-3.5" />
                        {saving ? 'Saving...' : 'Save Stories'}
                    </button>
                </div>
            </div>

            {/* Global Story Settings */}
            <div className="p-4 rounded-2xl border border-brand-border bg-brand-soft/40 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div>
                    <label className="block font-medium text-neutral-600 mb-1">
                        1st Circle Instagram Link
                    </label>
                    <input
                        type="url"
                        value={localSettings.instagramUrl}
                        onChange={(e) =>
                            setLocalSettings({ ...localSettings, instagramUrl: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-white"
                    />
                </div>
                <div>
                    <label className="block font-medium text-neutral-600 mb-1">
                        Auto-Swipe Speed (Seconds)
                    </label>
                    <select
                        value={localSettings.slideDurationSec}
                        onChange={(e) =>
                            setLocalSettings({
                                ...localSettings,
                                slideDurationSec: Number(e.target.value) || 4,
                            })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-white"
                    >
                        <option value={3}>3 seconds</option>
                        <option value={4}>4 seconds</option>
                        <option value={5}>5 seconds</option>
                        <option value={7}>7 seconds</option>
                    </select>
                </div>
                <div>
                    <label className="block font-medium text-neutral-600 mb-1">
                        After Customer Sees Story
                    </label>
                    <select
                        value={localSettings.afterSeenMode}
                        onChange={(e) =>
                            setLocalSettings({
                                ...localSettings,
                                afterSeenMode: e.target.value as 'remove' | 'unring',
                            })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-white"
                    >
                        <option value="unring">Remove gold ring (keep circle visible)</option>
                        <option value="remove">Hide circle completely after seeing</option>
                    </select>
                </div>
            </div>

            {/* Story Circles List */}
            <div className="space-y-4">
                {localStories.map((story) => (
                    <div
                        key={story.id}
                        className="p-4 sm:p-5 rounded-2xl border border-brand-border bg-white space-y-4"
                    >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100">
                            <div className="flex items-center gap-3 flex-1 min-w-0">
                                <div className="relative w-12 h-12 rounded-full overflow-hidden border-[1.5px] border-brand-accent shrink-0">
                                    <Image
                                        src={story.coverImage}
                                        alt={story.title}
                                        fill
                                        sizes="48px"
                                        className="object-cover"
                                    />
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-1">
                                    <input
                                        type="text"
                                        value={story.title}
                                        onChange={(e) => updateStory(story.id, { title: e.target.value })}
                                        placeholder="Circle Title"
                                        className="px-3 py-1.5 rounded-xl border border-neutral-200 text-xs font-semibold"
                                    />
                                    <input
                                        type="text"
                                        value={story.ctaLabel || ''}
                                        onChange={(e) =>
                                            updateStory(story.id, { ctaLabel: e.target.value })
                                        }
                                        placeholder="Button Text (e.g. Shop Now)"
                                        className="px-3 py-1.5 rounded-xl border border-neutral-200 text-xs"
                                    />
                                    <input
                                        type="text"
                                        value={story.ctaHref || ''}
                                        onChange={(e) =>
                                            updateStory(story.id, { ctaHref: e.target.value })
                                        }
                                        placeholder="Link (e.g. /rentals)"
                                        className="px-3 py-1.5 rounded-xl border border-neutral-200 text-xs"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                                <button
                                    type="button"
                                    onClick={() => addSlide(story.id)}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-brand-soft border border-brand-border text-brand-primary text-xs font-semibold"
                                >
                                    <Plus className="w-3.5 h-3.5" />
                                    Add Image
                                </button>
                                <button
                                    type="button"
                                    onClick={() => removeStoryCircle(story.id)}
                                    className="p-2 rounded-lg text-neutral-400 hover:text-red-500 hover:bg-red-50"
                                    aria-label={`Delete ${story.title}`}
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        {/* Slides */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {story.slides.map((slide, idx) => (
                                <div
                                    key={slide.id}
                                    className="p-3 rounded-xl border border-neutral-200 bg-brand-soft/20 space-y-2.5"
                                >
                                    <div className="flex items-center justify-between text-xs text-neutral-500">
                                        <span className="font-semibold">Slide {idx + 1}</span>
                                        {story.slides.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => removeSlide(story.id, slide.id)}
                                                className="text-neutral-400 hover:text-red-500"
                                            >
                                                Remove
                                            </button>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-2.5">
                                        <div className="relative w-14 h-20 rounded-lg overflow-hidden bg-white border border-brand-border shrink-0">
                                            <Image
                                                src={slide.imageUrl}
                                                alt={`Slide ${idx + 1}`}
                                                fill
                                                sizes="56px"
                                                className="object-cover"
                                            />
                                        </div>
                                        <div className="flex-1 space-y-1.5">
                                            <label className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-accent text-white text-[11px] font-semibold">
                                                <Upload className="w-3 h-3" />
                                                {uploadingSlide === slide.id ? 'Uploading...' : 'Upload'}
                                                <input
                                                    type="file"
                                                    accept="image/png,image/jpeg,image/webp"
                                                    onChange={(e) => handleSlideUpload(story.id, slide.id, e)}
                                                    className="hidden"
                                                />
                                            </label>
                                            <button
                                                type="button"
                                                onClick={() => loadGallery(story.id, slide.id)}
                                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-brand-border text-brand-primary text-[11px] font-medium ml-1"
                                            >
                                                <ImageIcon className="w-3 h-3" />
                                                Gallery
                                            </button>
                                            <input
                                                type="text"
                                                value={slide.caption || ''}
                                                onChange={(e) =>
                                                    updateSlide(story.id, slide.id, {
                                                        caption: e.target.value,
                                                    })
                                                }
                                                placeholder="Slide caption..."
                                                className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-200 bg-white text-xs"
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            {/* Gallery Picker Modal */}
            {galleryTarget && (
                <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl border border-brand-border p-5 w-full max-w-md space-y-3">
                        <div className="flex items-center justify-between">
                            <h3 className="font-serif text-base font-semibold">Pick Story Image</h3>
                            <button
                                type="button"
                                onClick={() => setGalleryTarget(null)}
                                className="text-xs text-neutral-500"
                            >
                                Close
                            </button>
                        </div>
                        <div className="grid grid-cols-4 gap-2 max-h-64 overflow-y-auto">
                            {galleryImages.map((img) => (
                                <button
                                    key={img}
                                    type="button"
                                    onClick={() => {
                                        updateSlide(
                                            galleryTarget.storyId,
                                            galleryTarget.slideId,
                                            { imageUrl: img },
                                            true
                                        );
                                        setGalleryTarget(null);
                                    }}
                                    className="relative aspect-square rounded-lg overflow-hidden border border-neutral-200 hover:border-brand-accent"
                                >
                                    <Image src={img} alt="Gallery" fill sizes="80px" className="object-cover" />
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
