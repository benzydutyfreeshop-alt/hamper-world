"use client";

import { useState } from 'react';
import Image from 'next/image';
import { Check, MessageCircle, ShoppingBag, Plus, Minus } from 'lucide-react';
import { useCatalog } from '@/context/CatalogContext';
import { useCart } from '@/context/CartContext';
import { Product } from '@/types/products';

type FillerFilter = string;

export function HamperWorkshopSection() {
    const { boxes, fillers } = useCatalog();
    const { addToCart, openCart } = useCart();

    const [step, setStep] = useState<1 | 2 | 3>(1);
    const [selectedBoxId, setSelectedBoxId] = useState(boxes[0]?.id || 'box-acrylic');
    const [selectedSizeLabel, setSelectedSizeLabel] = useState(boxes[0]?.sizes[0]?.label || 'Medium');
    const [fillerFilter, setFillerFilter] = useState<FillerFilter>('All');
    const [selectedFillerIds, setSelectedFillerIds] = useState<string[]>(
        fillers.slice(0, 2).map((f) => f.id)
    );
    const [customNote, setCustomNote] = useState('');
    const [addedFeedback, setAddedFeedback] = useState(false);

    const activeBox = boxes.find((b) => b.id === selectedBoxId) || boxes[0];
    const activeSize =
        activeBox?.sizes.find((s) => s.label === selectedSizeLabel) ||
        activeBox?.sizes[0] || { label: 'Standard', price: 0 };

    const selectedFillers = fillers.filter((f) => selectedFillerIds.includes(f.id));
    const fillersTotal = selectedFillers.reduce((sum, f) => sum + f.price, 0);
    const totalEstimate = activeSize.price + fillersTotal;

    const fillerCategories = ['All', ...Array.from(new Set(fillers.map((f) => f.category)))];
    const visibleFillers = fillers.filter(
        (f) => fillerFilter === 'All' || f.category === fillerFilter
    );

    const handleSelectBox = (boxId: string) => {
        const nextBox = boxes.find((b) => b.id === boxId);
        if (!nextBox) return;
        setSelectedBoxId(boxId);
        setSelectedSizeLabel(nextBox.sizes[0]?.label || 'Standard');
    };

    const toggleFiller = (id: string) => {
        setSelectedFillerIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
        );
    };

    const handleAddCustomToBag = () => {
        const fillerNames = selectedFillers.map((f) => f.name).join(', ');
        const noteSuffix = customNote.trim() ? ` | Note: "${customNote.trim()}"` : '';
        const customProduct: Product = {
            id: `workshop-${activeBox.id}-${activeSize.label}-${selectedFillerIds.join('-')}`,
            name: `Custom ${activeBox.name}${fillerNames ? ` + ${fillerNames}` : ''}${noteSuffix}`,
            description: `Custom built hamper in Hamper Workshop (${activeBox.material})`,
            imageUrl: activeBox.imageUrl,
            itemType: 'shop',
            mainCategory: 'hampers',
            notes: {
                top: activeBox.material,
                heart: `${selectedFillers.length} items`,
                base: activeSize.label,
            },
            variants: [
                {
                    size: `${activeSize.label} (${selectedFillers.length} items)`,
                    price: totalEstimate,
                    category: activeBox.material,
                },
            ],
        };

        addToCart(
            customProduct,
            `${activeSize.label} (${selectedFillers.length} items)`,
            totalEstimate,
            `Custom ${activeBox.material}`,
            1
        );
        setAddedFeedback(true);
        setTimeout(() => setAddedFeedback(false), 2000);
        openCart();
    };

    const handleWhatsAppQuote = () => {
        let message = `Hello Hamper World! I built a custom hamper in your Hamper Workshop:\n\n`;
        message += `• Base: ${activeBox.name} (${activeSize.label}) — ₹${activeSize.price}\n`;
        if (selectedFillers.length > 0) {
            message += `• Items inside:\n`;
            selectedFillers.forEach((f) => {
                message += `   - ${f.name} (${f.category}) — ₹${f.price}\n`;
            });
        }
        if (customNote.trim()) {
            message += `• Ribbon / Card Note: "${customNote.trim()}"\n`;
        }
        message += `\nEstimated Total: ₹${totalEstimate}`;
        window.open(`https://wa.me/919526689880?text=${encodeURIComponent(message)}`, '_blank');
    };

    return (
        <section id="workshop" className="py-12 md:py-16 bg-white border-b border-brand-border/60">
            <div className="container mx-auto px-4 max-w-5xl">
                {/* Header */}
                <div className="text-center mb-8">
                    <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-primary">
                        Custom Hamper Studio
                    </span>
                    <h2 className="text-2xl md:text-4xl font-serif text-neutral-900 mt-1">
                        Hamper Workshop
                    </h2>
                    <p className="text-xs md:text-sm text-neutral-500 mt-1.5 max-w-lg mx-auto">
                        Build your own hamper in 3 simple steps: choose Acrylic, Wooden, or Metal, pick Korean Cute items, Metal Cars, or Chocolates, and send directly to WhatsApp.
                    </p>
                </div>

                {/* Main Card */}
                <div className="rounded-3xl border border-brand-border bg-white p-4 sm:p-6 md:p-8 shadow-sm">
                    {/* 3-Step Indicator */}
                    <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-6">
                        {[
                            { num: 1 as const, label: '1. Pick Box' },
                            { num: 2 as const, label: '2. Pick Stuffs' },
                            { num: 3 as const, label: '3. Finish' },
                        ].map((s) => {
                            const isActive = step === s.num;
                            return (
                                <button
                                    key={s.num}
                                    type="button"
                                    onClick={() => setStep(s.num)}
                                    className={`py-2.5 px-3 rounded-xl border text-xs md:text-sm font-medium transition-all ${
                                        isActive
                                            ? 'bg-brand-soft border-[1.5px] border-brand-accent text-brand-primary font-semibold'
                                            : 'bg-white border-neutral-200 text-neutral-500 hover:border-brand-border'
                                    }`}
                                >
                                    {s.label}
                                </button>
                            );
                        })}
                    </div>

                    {/* Step 1: Base Box */}
                    {step === 1 && (
                        <div className="space-y-5">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                                {boxes.map((box) => {
                                    const isSelected = box.id === selectedBoxId;
                                    return (
                                        <button
                                            key={box.id}
                                            type="button"
                                            onClick={() => handleSelectBox(box.id)}
                                            className={`text-left rounded-2xl border p-4 transition-all flex md:flex-col gap-3.5 ${
                                                isSelected
                                                    ? 'bg-brand-soft border-[1.5px] border-brand-accent'
                                                    : 'bg-white border-neutral-200 hover:border-brand-border'
                                            }`}
                                        >
                                            <div className="relative w-20 h-20 md:w-full md:h-36 rounded-xl overflow-hidden bg-white border border-brand-border/60 shrink-0">
                                                <Image
                                                    src={box.imageUrl}
                                                    alt={box.name}
                                                    fill
                                                    sizes="(max-width: 768px) 80px, 280px"
                                                    className="object-cover"
                                                />
                                            </div>
                                            <div className="flex-1 flex flex-col justify-between">
                                                <div>
                                                    <span className="text-[11px] uppercase tracking-wider font-semibold text-brand-primary">
                                                        {box.material}
                                                    </span>
                                                    <h3 className="text-sm font-semibold text-neutral-900 mt-0.5">
                                                        {box.name}
                                                    </h3>
                                                    <p className="text-xs text-neutral-500 mt-0.5">
                                                        {box.subtitle}
                                                    </p>
                                                </div>
                                                <div className="text-xs font-semibold text-brand-primary mt-2">
                                                    from ₹{box.sizes[0].price}
                                                </div>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Size Options + Next */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-neutral-100">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-xs text-neutral-500 mr-1">Box Size:</span>
                                    {activeBox.sizes.map((sz) => {
                                        const on = activeSize.label === sz.label;
                                        return (
                                            <button
                                                key={sz.label}
                                                type="button"
                                                onClick={() => setSelectedSizeLabel(sz.label)}
                                                className={`px-3.5 py-1.5 rounded-full border text-xs font-medium transition-colors ${
                                                    on
                                                        ? 'bg-brand-accent text-white border-brand-accent'
                                                        : 'bg-white text-neutral-700 border-neutral-200 hover:border-brand-border'
                                                }`}
                                            >
                                                {sz.label} • ₹{sz.price}
                                            </button>
                                        );
                                    })}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setStep(2)}
                                    className="px-6 py-2.5 rounded-full bg-brand-accent text-white text-xs font-semibold uppercase tracking-wider hover:bg-brand-primary transition-colors"
                                >
                                    Next: Pick Stuffs →
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Step 2: Fillers */}
                    {step === 2 && (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                                <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
                                    {fillerCategories.map((cat) => {
                                        const on = fillerFilter === cat;
                                        return (
                                            <button
                                                key={cat}
                                                type="button"
                                                onClick={() => setFillerFilter(cat)}
                                                className={`px-3 py-1.5 rounded-full border text-xs whitespace-nowrap transition-colors ${
                                                    on
                                                        ? 'bg-brand-primary text-white border-brand-primary font-medium'
                                                        : 'bg-white text-neutral-600 border-neutral-200 hover:border-brand-border'
                                                }`}
                                            >
                                                {cat}
                                            </button>
                                        );
                                    })}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setStep(3)}
                                    className="text-xs font-semibold text-brand-primary hover:text-brand-dark"
                                >
                                    Review Summary →
                                </button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {visibleFillers.map((filler) => {
                                    const picked = selectedFillerIds.includes(filler.id);
                                    return (
                                        <button
                                            key={filler.id}
                                            type="button"
                                            onClick={() => toggleFiller(filler.id)}
                                            className={`text-left p-3 rounded-2xl border flex items-center justify-between gap-3 transition-all ${
                                                picked
                                                    ? 'bg-brand-soft border-[1.5px] border-brand-accent'
                                                    : 'bg-white border-neutral-200 hover:border-brand-border'
                                            }`}
                                        >
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-white border border-brand-border/60 shrink-0">
                                                    <Image
                                                        src={filler.imageUrl}
                                                        alt={filler.name}
                                                        fill
                                                        sizes="48px"
                                                        className="object-cover"
                                                    />
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="text-xs font-semibold text-neutral-900 truncate">
                                                        {filler.name}
                                                    </div>
                                                    <div className="text-xs text-neutral-500 truncate">
                                                        {filler.category}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2.5 shrink-0">
                                                <span className="text-xs font-semibold text-brand-primary">
                                                    ₹{filler.price}
                                                </span>
                                                <span
                                                    className={`w-7 h-7 rounded-full flex items-center justify-center border text-xs ${
                                                        picked
                                                            ? 'bg-brand-accent text-white border-brand-accent'
                                                            : 'bg-white text-neutral-600 border-neutral-300'
                                                    }`}
                                                >
                                                    {picked ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                                                </span>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="flex items-center justify-between pt-4 border-t border-neutral-100">
                                <button
                                    type="button"
                                    onClick={() => setStep(1)}
                                    className="text-xs text-neutral-500 hover:text-neutral-900"
                                >
                                    ← Back to Box
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setStep(3)}
                                    className="px-6 py-2.5 rounded-full bg-brand-accent text-white text-xs font-semibold uppercase tracking-wider hover:bg-brand-primary transition-colors"
                                >
                                    Next: Finish &amp; Quote →
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Step 3: Summary & Action */}
                    {step === 3 && (
                        <div className="space-y-5">
                            <div className="rounded-2xl bg-brand-soft border border-brand-border p-4 sm:p-5 space-y-2.5">
                                <div className="text-xs uppercase tracking-wider font-semibold text-brand-primary">
                                    Your Custom Hamper Summary
                                </div>

                                <div className="flex items-center justify-between text-xs sm:text-sm text-neutral-900 font-medium">
                                    <span>
                                        {activeBox.name} ({activeSize.label})
                                    </span>
                                    <span>₹{activeSize.price}</span>
                                </div>

                                {selectedFillers.length === 0 ? (
                                    <p className="text-xs text-neutral-500">
                                        No fillers selected yet — go back to Step 2 or order the box on its own.
                                    </p>
                                ) : (
                                    selectedFillers.map((f) => (
                                        <div
                                            key={f.id}
                                            className="flex items-center justify-between text-xs text-neutral-700"
                                        >
                                            <span>+ {f.name}</span>
                                            <div className="flex items-center gap-3">
                                                <span>₹{f.price}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => toggleFiller(f.id)}
                                                    aria-label={`Remove ${f.name}`}
                                                    className="text-neutral-400 hover:text-red-500"
                                                >
                                                    <Minus className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}

                                <div className="pt-3 border-t border-brand-border flex items-center justify-between text-sm sm:text-base font-semibold text-brand-primary">
                                    <span>Estimated Total</span>
                                    <span>₹{totalEstimate}</span>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-neutral-600 block">
                                    Ribbon / Gift Card Message (optional)
                                </label>
                                <input
                                    type="text"
                                    value={customNote}
                                    onChange={(e) => setCustomNote(e.target.value)}
                                    placeholder="e.g. Happy Bride to Be! With love..."
                                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-xs sm:text-sm focus:outline-none focus:border-brand-accent"
                                />
                            </div>

                            <div className="flex flex-col sm:flex-row gap-3">
                                <button
                                    type="button"
                                    onClick={handleAddCustomToBag}
                                    className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-brand-primary text-brand-primary text-xs font-semibold uppercase tracking-wider hover:bg-brand-soft transition-colors"
                                >
                                    <ShoppingBag className="w-4 h-4" />
                                    {addedFeedback ? 'Added to Bag' : 'Add Custom Hamper to Bag'}
                                </button>
                                <button
                                    type="button"
                                    onClick={handleWhatsAppQuote}
                                    className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-brand-accent text-white text-xs font-semibold uppercase tracking-wider hover:bg-brand-primary transition-colors"
                                >
                                    <MessageCircle className="w-4 h-4" />
                                    Send Quote on WhatsApp
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Persistent Footer Strip */}
                    <div className="mt-6 pt-4 border-t border-neutral-100 flex items-center justify-between text-xs">
                        <span className="text-neutral-500">
                            {activeBox.material} ({activeSize.label}) + {selectedFillers.length} items
                        </span>
                        <span className="font-semibold text-brand-primary">
                            Live Total: ₹{totalEstimate}
                        </span>
                    </div>
                </div>
            </div>
        </section>
    );
}
