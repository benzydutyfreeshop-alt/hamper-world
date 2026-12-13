"use client";

import { Variant } from '@/types/products';
import { useCatalog } from '@/context/CatalogContext';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowLeft, Sparkles, Gift, Tag, ShoppingBag, Minus, Plus, Calendar } from 'lucide-react';
import Link from 'next/link';
import { useState, useMemo, use } from 'react';
import { useCart } from '@/context/CartContext';
import { cn } from '@/lib/utils';

export default function ProductPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const { products } = useCatalog();
    const product = products.find((p) => p.id === id);
    const { addToCart } = useCart();

    // Group variants by category
    const categories = useMemo(() => {
        if (!product) return [];
        return Array.from(new Set(product.variants.map(v => v.category)));
    }, [product]);

    const [selectedCategory, setSelectedCategory] = useState<string>(categories[0] || '');

    // Filter sizes based on selected category
    const availableVariants = useMemo(() => {
        if (!product) return [];
        return product.variants.filter(v => v.category === selectedCategory);
    }, [product, selectedCategory]);

    const [selectedVariant, setSelectedVariant] = useState<Variant | null>(availableVariants[0] || null);
    const [quantity, setQuantity] = useState(1);
    const [rentalDate, setRentalDate] = useState('');

    if (!product) {
        return notFound();
    }

    const isRental = product.itemType === 'rental';

    // Update selected variant when category changes
    const handleCategoryChange = (cat: string) => {
        setSelectedCategory(cat);
        const firstVar = product.variants.find(v => v.category === cat);
        if (firstVar) setSelectedVariant(firstVar);
    };

    return (
        <div className="bg-brand-light min-h-screen py-12 md:py-24">
            <div className="container mx-auto px-4">

                <Link
                    href="/#collection"
                    className="inline-flex items-center gap-2 mb-12 text-sm uppercase tracking-wider text-brand-primary/60 hover:text-brand-primary transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Collection
                </Link>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 xl:gap-24 items-center">

                    <div className="relative aspect-[3/4] w-full overflow-hidden rounded-sm bg-white shadow-2xl">
                        <Image
                            src={product.imageUrl}
                            alt={product.name}
                            fill
                            className="object-cover"
                            priority
                        />
                    </div>

                    <div className="space-y-8">
                        <div>
                            <h2 className="text-sm font-bold tracking-[0.2em] text-brand-accent uppercase mb-2">
                                {selectedCategory || (isRental ? 'Event Rental' : 'Hamper World')}
                            </h2>
                            <h1 className="text-2xl md:text-5xl font-serif text-neutral-900 mb-4 leading-tight">
                                {product.name}
                            </h1>
                            <p className="text-2xl md:text-3xl font-light text-brand-primary">
                                {selectedVariant
                                    ? `₹${selectedVariant.price.toFixed(0)}${isRental ? ' / day' : ''}`
                                    : 'Select Option'}
                            </p>
                        </div>

                        <div className="border-y border-brand-primary/10 py-8 space-y-8">
                            <p className="text-lg leading-relaxed text-brand-primary/70 font-light">
                                {product.description}
                            </p>

                            {/* Category Selector */}
                            {categories.length > 1 && (
                                <div>
                                    <h3 className="text-xs font-bold uppercase tracking-widest text-brand-primary/60 mb-3">Select Collection</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {categories.map((cat) => (
                                            <button
                                                key={cat}
                                                onClick={() => handleCategoryChange(cat)}
                                                className={cn(
                                                    "px-4 py-2 border text-sm font-medium transition-all duration-300 rounded-sm",
                                                    selectedCategory === cat
                                                        ? "border-brand-primary bg-brand-primary text-white"
                                                        : "border-brand-primary/20 text-brand-primary/60 hover:border-brand-primary/50"
                                                )}
                                            >
                                                {cat}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Option / Variant Selector */}
                            <div>
                                <h3 className="text-xs font-bold uppercase tracking-widest text-neutral-500 mb-3">
                                    {isRental ? 'Select Package' : 'Select Option / Variant'}
                                </h3>
                                <div className="flex flex-wrap gap-3">
                                    {availableVariants.map((variant) => (
                                        <button
                                            key={variant.size}
                                            onClick={() => setSelectedVariant(variant)}
                                            className={cn(
                                                "min-w-[80px] px-4 py-2 border text-sm font-medium transition-all duration-200 rounded-full inline-flex items-center gap-2",
                                                selectedVariant?.size === variant.size
                                                    ? "border-brand-accent bg-brand-accent text-white shadow-sm"
                                                    : "border-neutral-200 text-neutral-700 hover:border-brand-accent"
                                            )}
                                        >
                                            {variant.colorHex && (
                                                <span
                                                    className="w-3 h-3 rounded-full border border-black/15"
                                                    style={{ backgroundColor: variant.colorHex }}
                                                />
                                            )}
                                            {variant.size}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {isRental && (
                                <div>
                                    <label className="text-xs font-bold uppercase tracking-widest text-neutral-500 mb-2 block">
                                        Event Date (Optional)
                                    </label>
                                    <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-brand-border bg-brand-soft/40">
                                        <Calendar className="w-4 h-4 text-brand-primary" />
                                        <input
                                            type="date"
                                            value={rentalDate}
                                            onChange={(e) => setRentalDate(e.target.value)}
                                            className="bg-transparent text-sm text-neutral-800 focus:outline-none"
                                        />
                                    </div>
                                </div>
                            )}

                            <div className="pt-4 flex items-end gap-3 sm:gap-6">
                                {/* Quantity Selector */}
                                <div className="flex-shrink-0">
                                    <h3 className="text-xs font-bold uppercase tracking-widest text-neutral-500 mb-3">
                                        {isRental ? 'Days / Qty' : 'Quantity'}
                                    </h3>
                                    <div className="flex items-center border border-neutral-200 rounded-full h-[52px]">
                                        <button
                                            onClick={() => setQuantity(q => Math.max(1, q - 1))}
                                            className="h-full px-3 hover:bg-brand-soft transition-colors rounded-l-full"
                                            aria-label="Decrease quantity"
                                        >
                                            <Minus className="w-4 h-4 text-neutral-700" />
                                        </button>
                                        <span className="w-10 sm:w-12 text-center text-neutral-900 font-medium">{quantity}</span>
                                        <button
                                            onClick={() => setQuantity(q => q + 1)}
                                            className="h-full px-3 hover:bg-brand-soft transition-colors rounded-r-full"
                                            aria-label="Increase quantity"
                                        >
                                            <Plus className="w-4 h-4 text-neutral-700" />
                                        </button>
                                    </div>
                                </div>

                                <button
                                    onClick={() => {
                                        if (!selectedVariant) return;
                                        const variantLabel = isRental && rentalDate
                                            ? `${selectedVariant.size} (${rentalDate})`
                                            : selectedVariant.size;
                                        addToCart(product, variantLabel, selectedVariant.price, selectedVariant.category, quantity);
                                    }}
                                    disabled={!selectedVariant}
                                    className="flex-1 bg-brand-accent text-white h-[52px] px-4 sm:px-8 rounded-full text-xs sm:text-sm font-semibold uppercase tracking-widest hover:bg-brand-primary transition-colors duration-300 shadow-sm flex items-center justify-center gap-2 sm:gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
                                    <span className="whitespace-nowrap">{isRental ? 'Add Rental to Bag' : 'Add to Bag'}</span>
                                </button>
                            </div>
                        </div>

                        {/* Highlights / Included Specs */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-serif text-neutral-900 border-b border-brand-border pb-2 inline-block">
                                {isRental ? 'Rental Highlights' : 'Item Highlights'}
                            </h3>
                            <div className="grid grid-cols-3 gap-2 sm:gap-6 pt-4">
                                <div className="flex flex-col gap-1 sm:gap-2 text-center sm:text-left border-r border-neutral-100 last:border-0 pr-1 sm:pr-0">
                                    <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 text-brand-primary">
                                        <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
                                        <span className="text-[11px] sm:text-xs uppercase tracking-wider font-semibold">Feature</span>
                                    </div>
                                    <p className="text-xs sm:text-sm text-neutral-600 leading-tight">{product.notes.top}</p>
                                </div>
                                <div className="flex flex-col gap-1 sm:gap-2 text-center sm:text-left border-r border-neutral-100 last:border-0 px-1 sm:px-0">
                                    <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 text-brand-primary">
                                        <Gift className="w-4 h-4 sm:w-5 sm:h-5" />
                                        <span className="text-[11px] sm:text-xs uppercase tracking-wider font-semibold">Detail</span>
                                    </div>
                                    <p className="text-xs sm:text-sm text-neutral-600 leading-tight">{product.notes.heart}</p>
                                </div>
                                <div className="flex flex-col gap-1 sm:gap-2 text-center sm:text-left pl-1 sm:pl-0">
                                    <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 text-brand-primary">
                                        <Tag className="w-4 h-4 sm:w-5 sm:h-5" />
                                        <span className="text-[11px] sm:text-xs uppercase tracking-wider font-semibold">Type</span>
                                    </div>
                                    <p className="text-xs sm:text-sm text-neutral-600 leading-tight">{product.notes.base}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
