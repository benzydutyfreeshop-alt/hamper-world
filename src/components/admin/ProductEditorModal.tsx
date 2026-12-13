"use client";

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { X, Upload, Plus, Trash2, ImageIcon } from 'lucide-react';
import { Product, StoreCategory, StoreOccasion, Variant } from '@/types/products';

interface ProductEditorModalProps {
    initialProduct: Product | null;
    defaultType: 'shop' | 'rental';
    categories: StoreCategory[];
    occasions: StoreOccasion[];
    onSave: (product: Product, isNew: boolean) => Promise<void>;
    onCancel: () => void;
}

export function ProductEditorModal({
    initialProduct,
    defaultType,
    categories,
    occasions,
    onSave,
    onCancel,
}: ProductEditorModalProps) {
    const isNew = !initialProduct;

    const [itemType, setItemType] = useState<'shop' | 'rental'>(
        initialProduct?.itemType || defaultType
    );
    const [name, setName] = useState(initialProduct?.name || '');
    const [mainCategory, setMainCategory] = useState(
        initialProduct?.mainCategory || (defaultType === 'rental' ? 'rentals' : 'korean')
    );
    const [collectionTag, setCollectionTag] = useState(initialProduct?.collectionTag || '');
    const [description, setDescription] = useState(initialProduct?.description || '');
    const [imageUrl, setImageUrl] = useState(
        initialProduct?.imageUrl || '/images/products/acrylic/1.png'
    );
    const [selectedOccasions, setSelectedOccasions] = useState<string[]>(
        initialProduct?.occasions || (defaultType === 'rental' ? ['bride'] : [])
    );
    const [notes, setNotes] = useState(
        initialProduct?.notes || {
            top: defaultType === 'rental' ? 'Backdrop Setup' : 'Premium Finish',
            heart: defaultType === 'rental' ? 'Props Included' : 'Gift Ready',
            base: defaultType === 'rental' ? '1-Day Rental' : 'Hamper World',
        }
    );
    const [variants, setVariants] = useState<Variant[]>(
        initialProduct?.variants?.length
            ? initialProduct.variants
            : [
                  {
                      size: defaultType === 'rental' ? 'Standard (1 Day)' : 'Standard',
                      price: defaultType === 'rental' ? 799 : 499,
                      category: defaultType === 'rental' ? 'Rental' : 'Korean Cute',
                      colorHex: '#C59B27',
                  },
              ]
    );

    const [uploading, setUploading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [galleryOpen, setGalleryOpen] = useState(false);
    const [galleryImages, setGalleryImages] = useState<string[]>([]);
    const [errorMsg, setErrorMsg] = useState('');

    useEffect(() => {
        if (galleryOpen && galleryImages.length === 0) {
            fetch('/api/upload')
                .then((r) => r.json())
                .then((d) => {
                    if (Array.isArray(d.images)) setGalleryImages(d.images);
                })
                .catch(() => {});
        }
    }, [galleryOpen, galleryImages.length]);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        setErrorMsg('');
        try {
            const fd = new FormData();
            fd.append('file', file);
            const res = await fetch('/api/upload', { method: 'POST', body: fd });
            const data = await res.json();
            if (!res.ok || !data.success) {
                setErrorMsg(data.error || 'Upload failed');
            } else {
                setImageUrl(data.url);
            }
        } catch {
            setErrorMsg('Failed to upload image');
        } finally {
            setUploading(false);
        }
    };

    const toggleOccasion = (id: string) => {
        setSelectedOccasions((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
        );
    };

    const updateVariant = (idx: number, patch: Partial<Variant>) => {
        setVariants((prev) => prev.map((v, i) => (i === idx ? { ...v, ...patch } : v)));
    };

    const addVariant = () => {
        setVariants((prev) => [
            ...prev,
            {
                size: itemType === 'rental' ? 'Deluxe (1 Day)' : 'New Option',
                price: 599,
                category: prev[0]?.category || (itemType === 'rental' ? 'Rental' : 'Korean Cute'),
                colorHex: '#C59B27',
            },
        ]);
    };

    const removeVariant = (idx: number) => {
        if (variants.length <= 1) return;
        setVariants((prev) => prev.filter((_, i) => i !== idx));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) {
            setErrorMsg('Please enter an item name.');
            return;
        }
        setSaving(true);
        setErrorMsg('');
        try {
            const slugBase = name
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-+|-+$/g, '')
                .slice(0, 24);
            const id = initialProduct?.id || `${itemType === 'rental' ? 'rent' : 'item'}-${slugBase || Date.now()}`;

            const payload: Product = {
                id,
                name: name.trim(),
                description: description.trim() || `${name.trim()} from Hamper World.`,
                imageUrl,
                itemType,
                mainCategory: itemType === 'rental' ? 'rentals' : mainCategory,
                occasions: selectedOccasions,
                collectionTag: collectionTag.trim() || (itemType === 'rental' ? 'Event Rental' : mainCategory),
                notes,
                variants: variants.map((v) => ({
                    ...v,
                    price: Number(v.price) || 0,
                })),
            };
            await onSave(payload, isNew);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="w-full sm:max-w-xl bg-white rounded-t-3xl sm:rounded-2xl border border-brand-border shadow-2xl max-h-[92vh] overflow-y-auto">
                {/* Header */}
                <div className="px-5 py-4 border-b border-brand-border flex items-center justify-between sticky top-0 bg-white z-10">
                    <div>
                        <span className="text-[11px] uppercase tracking-wider font-semibold text-brand-primary">
                            {itemType === 'rental' ? 'Event Rental Editor' : 'Product Editor'}
                        </span>
                        <h2 className="font-serif text-lg font-semibold text-neutral-900">
                            {isNew
                                ? itemType === 'rental'
                                    ? 'Add Event Rental'
                                    : 'Add Product'
                                : 'Edit Item'}
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onCancel}
                        className="p-2 rounded-full bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                        aria-label="Close modal"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs sm:text-sm">
                    {errorMsg && (
                        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                            {errorMsg}
                        </div>
                    )}

                    {/* Type Toggle */}
                    <div className="grid grid-cols-2 p-1 rounded-full bg-neutral-100 text-xs font-medium">
                        <button
                            type="button"
                            onClick={() => setItemType('shop')}
                            className={`py-2 rounded-full transition-all ${
                                itemType === 'shop'
                                    ? 'bg-white text-brand-primary font-semibold shadow-sm'
                                    : 'text-neutral-500'
                            }`}
                        >
                            Shop Product
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setItemType('rental');
                                setMainCategory('rentals');
                            }}
                            className={`py-2 rounded-full transition-all ${
                                itemType === 'rental'
                                    ? 'bg-white text-brand-primary font-semibold shadow-sm'
                                    : 'text-neutral-500'
                            }`}
                        >
                            Event Rental
                        </button>
                    </div>

                    {/* Photo Upload & Gallery */}
                    <div className="p-3.5 rounded-2xl border border-dashed border-brand-accent bg-brand-soft/60 space-y-3">
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-white border border-brand-border shrink-0">
                                    <Image
                                        src={imageUrl}
                                        alt="Preview"
                                        fill
                                        sizes="56px"
                                        className="object-cover"
                                    />
                                </div>
                                <div className="min-w-0">
                                    <div className="text-xs font-semibold text-neutral-900">Item Photo</div>
                                    <div className="text-xs text-neutral-500 truncate">{imageUrl}</div>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                                <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-accent text-white text-xs font-semibold hover:bg-brand-primary transition-colors">
                                    <Upload className="w-3.5 h-3.5" />
                                    {uploading ? 'Uploading...' : 'Upload'}
                                    <input
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp"
                                        onChange={handleFileUpload}
                                        className="hidden"
                                    />
                                </label>
                                <button
                                    type="button"
                                    onClick={() => setGalleryOpen(!galleryOpen)}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-brand-border text-brand-primary text-xs font-medium"
                                >
                                    <ImageIcon className="w-3.5 h-3.5" />
                                    Gallery
                                </button>
                            </div>
                        </div>

                        {galleryOpen && (
                            <div className="grid grid-cols-5 gap-2 pt-2 border-t border-brand-border max-h-40 overflow-y-auto">
                                {galleryImages.map((img) => (
                                    <button
                                        key={img}
                                        type="button"
                                        onClick={() => {
                                            setImageUrl(img);
                                            setGalleryOpen(false);
                                        }}
                                        className={`relative aspect-square rounded-lg overflow-hidden border-2 ${
                                            imageUrl === img ? 'border-brand-accent' : 'border-transparent'
                                        }`}
                                    >
                                        <Image src={img} alt="Gallery" fill sizes="64px" className="object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Name & Category */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-neutral-600 mb-1">
                                Item Name *
                            </label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder={
                                    itemType === 'rental'
                                        ? 'e.g. Bride to Be Pearl Arch Setup'
                                        : 'e.g. Korean Bunny Mood Lamp'
                                }
                                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-xs sm:text-sm focus:outline-none focus:border-brand-accent"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-neutral-600 mb-1">
                                Main Category
                            </label>
                            <select
                                value={itemType === 'rental' ? 'rentals' : mainCategory}
                                disabled={itemType === 'rental'}
                                onChange={(e) => setMainCategory(e.target.value)}
                                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 bg-white text-xs sm:text-sm focus:outline-none focus:border-brand-accent disabled:bg-neutral-50"
                            >
                                {categories
                                    .filter((c) => itemType === 'rental' || c.id !== 'rentals')
                                    .map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.name}
                                        </option>
                                    ))}
                                <option value="special">Special / Chocolates &amp; Gifts</option>
                            </select>
                        </div>
                    </div>

                    {/* Tag & Description */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-neutral-600 mb-1">
                                Collection Tag
                            </label>
                            <input
                                type="text"
                                value={collectionTag}
                                onChange={(e) => setCollectionTag(e.target.value)}
                                placeholder="e.g. Korean Cute, Metal Cars, Bride to Be"
                                className="w-full px-3.5 py-2 rounded-xl border border-neutral-200 text-xs focus:outline-none focus:border-brand-accent"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-neutral-600 mb-1">
                                Highlights (Feature / Detail / Type)
                            </label>
                            <div className="grid grid-cols-3 gap-1.5">
                                <input
                                    type="text"
                                    value={notes.top}
                                    onChange={(e) => setNotes({ ...notes, top: e.target.value })}
                                    placeholder="Feature"
                                    className="px-2 py-2 rounded-lg border border-neutral-200 text-xs"
                                />
                                <input
                                    type="text"
                                    value={notes.heart}
                                    onChange={(e) => setNotes({ ...notes, heart: e.target.value })}
                                    placeholder="Detail"
                                    className="px-2 py-2 rounded-lg border border-neutral-200 text-xs"
                                />
                                <input
                                    type="text"
                                    value={notes.base}
                                    onChange={(e) => setNotes({ ...notes, base: e.target.value })}
                                    placeholder="Type"
                                    className="px-2 py-2 rounded-lg border border-neutral-200 text-xs"
                                />
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-neutral-600 mb-1">
                            Description
                        </label>
                        <textarea
                            rows={2}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Short description shown on product detail page..."
                            className="w-full px-3.5 py-2 rounded-xl border border-neutral-200 text-xs sm:text-sm focus:outline-none focus:border-brand-accent"
                        />
                    </div>

                    {/* Occasions Assignment */}
                    <div>
                        <label className="block text-xs font-medium text-neutral-600 mb-1.5">
                            Show under Occasions (Rentals &amp; Matching Gifts)
                        </label>
                        <div className="flex flex-wrap gap-2">
                            {occasions.map((occ) => {
                                const on = selectedOccasions.includes(occ.id);
                                return (
                                    <button
                                        key={occ.id}
                                        type="button"
                                        onClick={() => toggleOccasion(occ.id)}
                                        className={`px-3 py-1.5 rounded-full border text-xs transition-colors ${
                                            on
                                                ? 'bg-brand-soft border-brand-accent text-brand-primary font-semibold'
                                                : 'bg-white border-neutral-200 text-neutral-600'
                                        }`}
                                    >
                                        {occ.title}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Variants & Color Swatches */}
                    <div className="space-y-2 pt-2 border-t border-neutral-100">
                        <div className="flex items-center justify-between">
                            <label className="text-xs font-semibold text-neutral-700">
                                {itemType === 'rental'
                                    ? 'Rental Packages (Price / Day)'
                                    : 'Variants, Prices & Swatches'}
                            </label>
                            <button
                                type="button"
                                onClick={addVariant}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:text-brand-dark"
                            >
                                <Plus className="w-3.5 h-3.5" />
                                Add Variant
                            </button>
                        </div>

                        <div className="space-y-2">
                            {variants.map((v, idx) => (
                                <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                                    <input
                                        type="text"
                                        value={v.size}
                                        onChange={(e) => updateVariant(idx, { size: e.target.value })}
                                        placeholder="Size / Scale / Pkg"
                                        className="col-span-4 px-2.5 py-2 rounded-lg border border-neutral-200 text-xs"
                                    />
                                    <input
                                        type="number"
                                        value={v.price}
                                        onChange={(e) =>
                                            updateVariant(idx, { price: Number(e.target.value) })
                                        }
                                        placeholder="Price"
                                        className="col-span-3 px-2.5 py-2 rounded-lg border border-neutral-200 text-xs"
                                    />
                                    <input
                                        type="text"
                                        value={v.category}
                                        onChange={(e) =>
                                            updateVariant(idx, { category: e.target.value })
                                        }
                                        placeholder="Type (Acrylic/Rental)"
                                        className="col-span-3 px-2.5 py-2 rounded-lg border border-neutral-200 text-xs"
                                    />
                                    <div className="col-span-2 flex items-center justify-end gap-1">
                                        <input
                                            type="color"
                                            value={v.colorHex || '#C59B27'}
                                            onChange={(e) =>
                                                updateVariant(idx, { colorHex: e.target.value })
                                            }
                                            title="Color swatch"
                                            className="w-7 h-7 rounded cursor-pointer border border-neutral-200 p-0"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => removeVariant(idx)}
                                            disabled={variants.length <= 1}
                                            className="p-1 text-neutral-400 hover:text-red-500 disabled:opacity-30"
                                            aria-label="Remove variant"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Footer Buttons */}
                    <div className="pt-3 border-t border-neutral-100 flex gap-3 sticky bottom-0 bg-white">
                        <button
                            type="button"
                            onClick={onCancel}
                            className="flex-1 py-2.5 rounded-full border border-neutral-200 text-xs font-semibold text-neutral-600 hover:bg-neutral-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="flex-1 py-2.5 rounded-full bg-brand-accent text-white text-xs font-semibold hover:bg-brand-primary transition-colors disabled:opacity-50"
                        >
                            {saving ? 'Saving...' : 'Save to Live Catalog'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
