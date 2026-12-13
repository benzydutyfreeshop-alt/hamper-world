"use client";

import { useState } from 'react';
import { Plus, Trash2, Save } from 'lucide-react';
import { StoreCategory, StoreOccasion } from '@/types/products';

interface CategoryOccasionManagerProps {
    categories: StoreCategory[];
    occasions: StoreOccasion[];
    onSaveMeta: (categories: StoreCategory[], occasions: StoreOccasion[]) => Promise<void>;
}

const ICON_OPTIONS = ['CalendarHeart', 'Gift', 'Heart', 'Car', 'Sparkles', 'Star', 'Tag'];

export function CategoryOccasionManager({
    categories,
    occasions,
    onSaveMeta,
}: CategoryOccasionManagerProps) {
    const [newCatName, setNewCatName] = useState('');
    const [newCatSub, setNewCatSub] = useState('');
    const [newCatIcon, setNewCatIcon] = useState('Tag');

    const [newOccTitle, setNewOccTitle] = useState('');
    const [newOccSub, setNewOccSub] = useState('');
    const [saving, setSaving] = useState(false);

    const handleAddCategory = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newCatName.trim()) return;
        const id = newCatName
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
        if (!id || categories.some((c) => c.id === id)) return;

        setSaving(true);
        try {
            const nextCats: StoreCategory[] = [
                ...categories,
                {
                    id,
                    name: newCatName.trim(),
                    subtitle: newCatSub.trim() || 'Curated Selection',
                    description: newCatSub.trim() || `Explore our ${newCatName.trim()} collection.`,
                    icon: newCatIcon,
                    href: `/collection/${id}`,
                },
            ];
            await onSaveMeta(nextCats, occasions);
            setNewCatName('');
            setNewCatSub('');
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteCategory = async (id: string) => {
        if (categories.length <= 1) return;
        setSaving(true);
        try {
            await onSaveMeta(
                categories.filter((c) => c.id !== id),
                occasions
            );
        } finally {
            setSaving(false);
        }
    };

    const handleAddOccasion = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newOccTitle.trim()) return;
        const id = newOccTitle
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
        if (!id || occasions.some((o) => o.id === id)) return;

        setSaving(true);
        try {
            const nextOccs: StoreOccasion[] = [
                ...occasions,
                {
                    id,
                    title: newOccTitle.trim(),
                    subtitle: newOccSub.trim() || 'Matching rentals & gift hampers',
                },
            ];
            await onSaveMeta(categories, nextOccs);
            setNewOccTitle('');
            setNewOccSub('');
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteOccasion = async (id: string) => {
        if (occasions.length <= 1) return;
        setSaving(true);
        try {
            await onSaveMeta(
                categories,
                occasions.filter((o) => o.id !== id)
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Shop Categories */}
            <div className="space-y-4">
                <div>
                    <h2 className="font-serif text-lg font-semibold text-neutral-900">
                        Shop Categories &amp; Highlights
                    </h2>
                    <p className="text-xs text-neutral-500">
                        Categories appear in the home Minimalist Highlights strip and `/collection/&lt;id&gt;`.
                    </p>
                </div>

                <div className="space-y-2.5">
                    {categories.map((cat) => (
                        <div
                            key={cat.id}
                            className="p-3.5 rounded-2xl border border-brand-border bg-white flex items-center justify-between gap-3"
                        >
                            <div>
                                <div className="text-sm font-semibold text-neutral-900">{cat.name}</div>
                                <div className="text-xs text-neutral-500">
                                    {cat.subtitle} • <span className="text-brand-primary">{cat.href}</span>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => handleDeleteCategory(cat.id)}
                                disabled={saving || categories.length <= 1}
                                className="p-2 rounded-lg text-neutral-400 hover:text-red-500 hover:bg-red-50 disabled:opacity-30"
                                aria-label={`Delete ${cat.name}`}
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    ))}
                </div>

                <form
                    onSubmit={handleAddCategory}
                    className="p-4 rounded-2xl border border-brand-border bg-brand-soft/50 space-y-3"
                >
                    <div className="text-xs font-semibold uppercase tracking-wider text-brand-primary">
                        + Add New Category
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                            type="text"
                            value={newCatName}
                            onChange={(e) => setNewCatName(e.target.value)}
                            placeholder="Category Name (e.g. Perfumes)"
                            className="px-3 py-2 rounded-xl border border-neutral-200 bg-white text-xs"
                        />
                        <input
                            type="text"
                            value={newCatSub}
                            onChange={(e) => setNewCatSub(e.target.value)}
                            placeholder="Subtitle (e.g. Duty Free Scents)"
                            className="px-3 py-2 rounded-xl border border-neutral-200 bg-white text-xs"
                        />
                    </div>
                    <div className="flex items-center justify-between gap-3">
                        <select
                            value={newCatIcon}
                            onChange={(e) => setNewCatIcon(e.target.value)}
                            className="px-3 py-2 rounded-xl border border-neutral-200 bg-white text-xs"
                        >
                            {ICON_OPTIONS.map((ic) => (
                                <option key={ic} value={ic}>
                                    Icon: {ic}
                                </option>
                            ))}
                        </select>
                        <button
                            type="submit"
                            disabled={saving}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brand-accent text-white text-xs font-semibold hover:bg-brand-primary transition-colors"
                        >
                            <Plus className="w-3.5 h-3.5" />
                            Add Category
                        </button>
                    </div>
                </form>
            </div>

            {/* Rental Occasions */}
            <div className="space-y-4">
                <div>
                    <h2 className="font-serif text-lg font-semibold text-neutral-900">
                        Event Rental Occasions
                    </h2>
                    <p className="text-xs text-neutral-500">
                        Occasions shown on `/rentals` so customers can filter setups by celebration.
                    </p>
                </div>

                <div className="space-y-2.5">
                    {occasions.map((occ) => (
                        <div
                            key={occ.id}
                            className="p-3.5 rounded-2xl border border-brand-border bg-brand-soft/40 flex items-center justify-between gap-3"
                        >
                            <div>
                                <div className="text-sm font-semibold text-brand-primary">{occ.title}</div>
                                <div className="text-xs text-neutral-600">{occ.subtitle}</div>
                            </div>
                            <button
                                type="button"
                                onClick={() => handleDeleteOccasion(occ.id)}
                                disabled={saving || occasions.length <= 1}
                                className="p-2 rounded-lg text-neutral-400 hover:text-red-500 hover:bg-red-50 disabled:opacity-30"
                                aria-label={`Delete ${occ.title}`}
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    ))}
                </div>

                <form
                    onSubmit={handleAddOccasion}
                    className="p-4 rounded-2xl border border-brand-border bg-brand-soft/50 space-y-3"
                >
                    <div className="text-xs font-semibold uppercase tracking-wider text-brand-primary">
                        + Add New Occasion
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                            type="text"
                            value={newOccTitle}
                            onChange={(e) => setNewOccTitle(e.target.value)}
                            placeholder="Title (e.g. Baby Shower)"
                            className="px-3 py-2 rounded-xl border border-neutral-200 bg-white text-xs"
                        />
                        <input
                            type="text"
                            value={newOccSub}
                            onChange={(e) => setNewOccSub(e.target.value)}
                            placeholder="Subtitle (e.g. Pastel arches & favors)"
                            className="px-3 py-2 rounded-xl border border-neutral-200 bg-white text-xs"
                        />
                    </div>
                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={saving}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brand-accent text-white text-xs font-semibold hover:bg-brand-primary transition-colors"
                        >
                            <Save className="w-3.5 h-3.5" />
                            Add Occasion
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
