"use client";

import { useState } from 'react';
import Image from 'next/image';
import { Plus, Trash2 } from 'lucide-react';
import { WorkshopBox, WorkshopFiller } from '@/data/workshop';

interface WorkshopManagerProps {
    boxes: WorkshopBox[];
    fillers: WorkshopFiller[];
    onSaveWorkshop: (boxes: WorkshopBox[], fillers: WorkshopFiller[]) => Promise<void>;
}

export function WorkshopManager({ boxes, fillers, onSaveWorkshop }: WorkshopManagerProps) {
    const [newFillerName, setNewFillerName] = useState('');
    const [newFillerCat, setNewFillerCat] = useState('Korean Cute');
    const [newFillerPrice, setNewFillerPrice] = useState('399');
    const [newFillerSub, setNewFillerSub] = useState('');
    const [saving, setSaving] = useState(false);

    const handleAddFiller = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newFillerName.trim()) return;
        setSaving(true);
        try {
            const nextFiller: WorkshopFiller = {
                id: `fill-${Date.now()}`,
                name: newFillerName.trim(),
                category: newFillerCat,
                subtitle: newFillerSub.trim() || 'Added via Admin Studio',
                price: Number(newFillerPrice) || 299,
                imageUrl: '/images/products/acrylic/2.png',
            };
            await onSaveWorkshop(boxes, [...fillers, nextFiller]);
            setNewFillerName('');
            setNewFillerSub('');
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteFiller = async (id: string) => {
        setSaving(true);
        try {
            await onSaveWorkshop(
                boxes,
                fillers.filter((f) => f.id !== id)
            );
        } finally {
            setSaving(false);
        }
    };

    const handleUpdateBoxSizePrice = async (boxId: string, sizeLabel: string, newPrice: number) => {
        const nextBoxes = boxes.map((b) =>
            b.id === boxId
                ? {
                      ...b,
                      sizes: b.sizes.map((s) =>
                          s.label === sizeLabel ? { ...s, price: newPrice } : s
                      ),
                  }
                : b
        );
        await onSaveWorkshop(nextBoxes, fillers);
    };

    return (
        <div className="space-y-8">
            {/* Base Boxes */}
            <div className="space-y-3">
                <div>
                    <h2 className="font-serif text-lg font-semibold text-neutral-900">
                        Workshop Base Boxes
                    </h2>
                    <p className="text-xs text-neutral-500">
                        Adjust Acrylic, Wooden, and Metal box base prices shown in Step 1 of `/workshop`.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                    {boxes.map((box) => (
                        <div
                            key={box.id}
                            className="p-4 rounded-2xl border border-brand-border bg-white space-y-3"
                        >
                            <div className="flex items-center gap-3">
                                <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-brand-soft border border-brand-border shrink-0">
                                    <Image
                                        src={box.imageUrl}
                                        alt={box.name}
                                        fill
                                        sizes="48px"
                                        className="object-cover"
                                    />
                                </div>
                                <div>
                                    <div className="text-xs font-semibold text-brand-primary">
                                        {box.material}
                                    </div>
                                    <div className="text-sm font-semibold text-neutral-900">
                                        {box.name}
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-1.5 pt-2 border-t border-neutral-100">
                                {box.sizes.map((sz) => (
                                    <div
                                        key={sz.label}
                                        className="flex items-center justify-between text-xs gap-2"
                                    >
                                        <span className="text-neutral-600">{sz.label}</span>
                                        <div className="flex items-center gap-1">
                                            <span className="text-neutral-400">₹</span>
                                            <input
                                                type="number"
                                                defaultValue={sz.price}
                                                onBlur={(e) =>
                                                    handleUpdateBoxSizePrice(
                                                        box.id,
                                                        sz.label,
                                                        Number(e.target.value) || sz.price
                                                    )
                                                }
                                                className="w-20 px-2 py-1 rounded-lg border border-neutral-200 text-right"
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Workshop Fillers */}
            <div className="space-y-3">
                <div>
                    <h2 className="font-serif text-lg font-semibold text-neutral-900">
                        Workshop Fillers &amp; Stuffs
                    </h2>
                    <p className="text-xs text-neutral-500">
                        Items customers can pick in Step 2 (Korean Cute, Metal Cars, Chocolates, Perfumes).
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {fillers.map((f) => (
                        <div
                            key={f.id}
                            className="p-3.5 rounded-2xl border border-brand-border bg-white flex items-center justify-between gap-3"
                        >
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-brand-soft border border-brand-border shrink-0">
                                    <Image
                                        src={f.imageUrl}
                                        alt={f.name}
                                        fill
                                        sizes="44px"
                                        className="object-cover"
                                    />
                                </div>
                                <div className="min-w-0">
                                    <div className="text-xs font-semibold text-neutral-900 truncate">
                                        {f.name}
                                    </div>
                                    <div className="text-xs text-neutral-500 truncate">
                                        {f.category} • ₹{f.price}
                                    </div>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => handleDeleteFiller(f.id)}
                                disabled={saving}
                                className="p-2 rounded-lg text-neutral-400 hover:text-red-500 hover:bg-red-50"
                                aria-label={`Delete ${f.name}`}
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    ))}
                </div>

                {/* Quick Add Filler */}
                <form
                    onSubmit={handleAddFiller}
                    className="p-4 rounded-2xl border border-brand-border bg-brand-soft/50 space-y-3"
                >
                    <div className="text-xs font-semibold uppercase tracking-wider text-brand-primary">
                        + Add Workshop Filler
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                        <input
                            type="text"
                            value={newFillerName}
                            onChange={(e) => setNewFillerName(e.target.value)}
                            placeholder="Item Name"
                            className="sm:col-span-2 px-3 py-2 rounded-xl border border-neutral-200 bg-white text-xs"
                        />
                        <select
                            value={newFillerCat}
                            onChange={(e) => setNewFillerCat(e.target.value)}
                            className="px-3 py-2 rounded-xl border border-neutral-200 bg-white text-xs"
                        >
                            <option value="Korean Cute">Korean Cute</option>
                            <option value="Metal Cars">Metal Cars</option>
                            <option value="Chocolates & Gifts">Chocolates &amp; Gifts</option>
                            <option value="Perfumes">Perfumes</option>
                        </select>
                        <input
                            type="number"
                            value={newFillerPrice}
                            onChange={(e) => setNewFillerPrice(e.target.value)}
                            placeholder="Price"
                            className="px-3 py-2 rounded-xl border border-neutral-200 bg-white text-xs"
                        />
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2.5 justify-between items-stretch sm:items-center">
                        <input
                            type="text"
                            value={newFillerSub}
                            onChange={(e) => setNewFillerSub(e.target.value)}
                            placeholder="Short note (optional)"
                            className="flex-1 px-3 py-2 rounded-xl border border-neutral-200 bg-white text-xs"
                        />
                        <button
                            type="submit"
                            disabled={saving}
                            className="inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-full bg-brand-accent text-white text-xs font-semibold hover:bg-brand-primary transition-colors"
                        >
                            <Plus className="w-3.5 h-3.5" />
                            Add Filler
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
