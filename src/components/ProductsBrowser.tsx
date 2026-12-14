"use client";

import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal, Grid3x3, List, X } from 'lucide-react';
import { useCatalog } from '@/context/CatalogContext';
import { ProductCard } from '@/components/ProductCard';
import { ProductListView } from '@/components/ProductListView';

type SortOption = 'featured' | 'name-asc' | 'price-low' | 'price-high';
type TypeFilter = 'all' | 'buy' | 'rental';
type PriceFilter = 'any' | 'under-600' | '600-2000' | '2000-plus';

export function ProductsBrowser() {
    const { products, categories, occasions } = useCatalog();
    const searchParams = useSearchParams();
    const initialQuery = searchParams.get('q') || '';
    const initialCat = searchParams.get('cat') || 'all';

    const [query, setQuery] = useState(initialQuery);
    const [activeCat, setActiveCat] = useState(initialCat);
    const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
    const [priceFilter, setPriceFilter] = useState<PriceFilter>('any');
    const [materialFilter, setMaterialFilter] = useState('All');
    const [occasionFilter, setOccasionFilter] = useState('all');
    const [sortBy, setSortBy] = useState<SortOption>('featured');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [filterSheetOpen, setFilterSheetOpen] = useState(false);

    useEffect(() => {
        setQuery(initialQuery);
    }, [initialQuery]);

    const filteredProducts = useMemo(() => {
        const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);

        const list = products.filter((product) => {
            // Search query
            if (terms.length > 0) {
                const haystack = [
                    product.name,
                    product.description,
                    product.collectionTag || '',
                    product.mainCategory || '',
                    ...product.variants.map((v) => `${v.category} ${v.size}`),
                ]
                    .join(' ')
                    .toLowerCase();
                if (!terms.every((t) => haystack.includes(t))) return false;
            }

            // Category pill
            if (activeCat !== 'all') {
                if (activeCat === 'rentals') {
                    if (product.itemType !== 'rental' && product.mainCategory !== 'rentals') return false;
                } else if (product.mainCategory !== activeCat) {
                    return false;
                }
            }

            // Type filter
            if (typeFilter === 'buy' && product.itemType === 'rental') return false;
            if (typeFilter === 'rental' && product.itemType !== 'rental') return false;

            // Price filter
            const minPrice =
                product.variants.length > 0
                    ? Math.min(...product.variants.map((v) => v.price))
                    : 0;
            if (priceFilter === 'under-600' && minPrice >= 600) return false;
            if (priceFilter === '600-2000' && (minPrice < 600 || minPrice > 2000)) return false;
            if (priceFilter === '2000-plus' && minPrice < 2000) return false;

            // Material / scale filter
            if (materialFilter !== 'All') {
                const matLower = materialFilter.toLowerCase();
                const matchesMat = product.variants.some(
                    (v) =>
                        v.category.toLowerCase() === matLower ||
                        v.size.toLowerCase().includes(matLower)
                );
                if (!matchesMat) return false;
            }

            // Occasion filter
            if (occasionFilter !== 'all') {
                if (!product.occasions?.includes(occasionFilter)) return false;
            }

            return true;
        });

        const sorted = [...list];
        if (sortBy === 'name-asc') {
            sorted.sort((a, b) => a.name.localeCompare(b.name));
        } else if (sortBy === 'price-low') {
            sorted.sort(
                (a, b) =>
                    Math.min(...a.variants.map((v) => v.price)) -
                    Math.min(...b.variants.map((v) => v.price))
            );
        } else if (sortBy === 'price-high') {
            sorted.sort(
                (a, b) =>
                    Math.min(...b.variants.map((v) => v.price)) -
                    Math.min(...a.variants.map((v) => v.price))
            );
        }

        return sorted;
    }, [products, query, activeCat, typeFilter, priceFilter, materialFilter, occasionFilter, sortBy]);

    const activeFilterCount =
        (typeFilter !== 'all' ? 1 : 0) +
        (priceFilter !== 'any' ? 1 : 0) +
        (materialFilter !== 'All' ? 1 : 0) +
        (occasionFilter !== 'all' ? 1 : 0);

    const resetAllFilters = () => {
        setTypeFilter('all');
        setPriceFilter('any');
        setMaterialFilter('All');
        setOccasionFilter('all');
    };

    return (
        <div className="bg-white min-h-screen pt-6 pb-20 md:py-10">
            <div className="container mx-auto px-4 max-w-6xl space-y-4">
                {/* Page Header */}
                <div className="flex items-baseline justify-between gap-3">
                    <div>
                        <span className="text-xs uppercase tracking-[0.2em] text-brand-primary font-semibold">
                            Hamper World Catalog
                        </span>
                        <h1 className="text-2xl md:text-4xl font-serif text-neutral-900 mt-0.5">
                            Products
                        </h1>
                    </div>
                    <span className="text-xs text-neutral-500 font-medium">
                        {filteredProducts.length} item{filteredProducts.length !== 1 ? 's' : ''}
                    </span>
                </div>

                {/* Clean Search Input */}
                <div className="relative">
                    <Search className="w-4 h-4 text-brand-primary absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search hampers, Korean cute, metal cars, rentals..."
                        className="w-full pl-10 pr-10 py-2.5 rounded-full border border-brand-border bg-brand-soft/40 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-brand-accent focus:bg-white transition-colors"
                    />
                    {query && (
                        <button
                            type="button"
                            onClick={() => setQuery('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-neutral-100 text-neutral-400"
                            aria-label="Clear search"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    )}
                </div>

                {/* Single-Row Category Pills */}
                <div
                    className="flex gap-2 overflow-x-auto pb-1 text-xs"
                    style={{ scrollbarWidth: 'none' }}
                >
                    <button
                        type="button"
                        onClick={() => setActiveCat('all')}
                        className={`px-3.5 py-1.5 rounded-full border whitespace-nowrap transition-colors ${
                            activeCat === 'all'
                                ? 'bg-brand-accent text-white border-brand-accent font-semibold'
                                : 'bg-white text-neutral-600 border-neutral-200 hover:border-brand-border'
                        }`}
                    >
                        All
                    </button>
                    {categories.map((cat) => {
                        const on = activeCat === cat.id;
                        return (
                            <button
                                key={cat.id}
                                type="button"
                                onClick={() => setActiveCat(cat.id)}
                                className={`px-3.5 py-1.5 rounded-full border whitespace-nowrap transition-colors ${
                                    on
                                        ? 'bg-brand-accent text-white border-brand-accent font-semibold'
                                        : 'bg-white text-neutral-600 border-neutral-200 hover:border-brand-border'
                                }`}
                            >
                                {cat.name === 'Event Rentals' ? 'Rentals' : cat.name}
                            </button>
                        );
                    })}
                </div>

                {/* Compact Utility Row: Filters + Sort + Grid/List */}
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-neutral-100 text-xs">
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setFilterSheetOpen(true)}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border transition-colors ${
                                activeFilterCount > 0
                                    ? 'bg-brand-soft border-brand-accent text-brand-primary font-semibold'
                                    : 'bg-white border-neutral-200 text-neutral-700 hover:border-brand-border'
                            }`}
                        >
                            <SlidersHorizontal className="w-3.5 h-3.5" />
                            <span>
                                Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                            </span>
                        </button>

                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value as SortOption)}
                            aria-label="Sort products"
                            className="px-3 py-1.5 rounded-full border border-neutral-200 bg-white text-neutral-700 text-xs focus:outline-none focus:border-brand-accent"
                        >
                            <option value="featured">Featured</option>
                            <option value="name-asc">Name (A–Z)</option>
                            <option value="price-low">Price: Low to High</option>
                            <option value="price-high">Price: High to Low</option>
                        </select>
                    </div>

                    <div className="inline-flex rounded-full border border-neutral-200 p-0.5 bg-white">
                        <button
                            type="button"
                            onClick={() => setViewMode('grid')}
                            className={`p-1.5 rounded-full transition-colors ${
                                viewMode === 'grid'
                                    ? 'bg-brand-soft text-brand-primary'
                                    : 'text-neutral-400 hover:text-neutral-700'
                            }`}
                            aria-label="Grid view"
                        >
                            <Grid3x3 className="w-4 h-4" />
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode('list')}
                            className={`p-1.5 rounded-full transition-colors ${
                                viewMode === 'list'
                                    ? 'bg-brand-soft text-brand-primary'
                                    : 'text-neutral-400 hover:text-neutral-700'
                            }`}
                            aria-label="List view"
                        >
                            <List className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Products Grid or List */}
                {filteredProducts.length === 0 ? (
                    <div className="py-16 text-center rounded-2xl border border-dashed border-brand-border bg-brand-soft/30 space-y-3">
                        <p className="text-sm text-neutral-600">
                            No products match your current filters.
                        </p>
                        <button
                            type="button"
                            onClick={() => {
                                setQuery('');
                                setActiveCat('all');
                                resetAllFilters();
                            }}
                            className="px-5 py-2 rounded-full bg-brand-accent text-white text-xs font-semibold"
                        >
                            Reset All Filters
                        </button>
                    </div>
                ) : viewMode === 'list' ? (
                    <ProductListView products={filteredProducts} />
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 md:gap-6 pt-1">
                        {filteredProducts.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                )}
            </div>

            {/* Slide-Up Filter Sheet (Option 1) */}
            {filterSheetOpen && (
                <div
                    className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-0 sm:p-4"
                    onClick={() => setFilterSheetOpen(false)}
                >
                    <div
                        className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl border border-brand-border p-5 space-y-4 shadow-2xl max-h-[85vh] overflow-y-auto"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
                            <div>
                                <div className="text-[11px] uppercase tracking-wider font-semibold text-brand-primary">
                                    Refine Products
                                </div>
                                <h2 className="font-serif text-lg font-semibold text-neutral-900">
                                    Filters
                                </h2>
                            </div>
                            <button
                                type="button"
                                onClick={() => setFilterSheetOpen(false)}
                                className="p-2 rounded-full bg-neutral-100 text-neutral-600"
                                aria-label="Close filters"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Type */}
                        <div className="space-y-2">
                            <div className="text-xs font-medium text-neutral-500">Type</div>
                            <div className="flex flex-wrap gap-2 text-xs">
                                {[
                                    { id: 'all' as const, label: 'All' },
                                    { id: 'buy' as const, label: 'Buy Only' },
                                    { id: 'rental' as const, label: 'Event Rentals' },
                                ].map((t) => (
                                    <button
                                        key={t.id}
                                        type="button"
                                        onClick={() => setTypeFilter(t.id)}
                                        className={`px-3.5 py-1.5 rounded-full border ${
                                            typeFilter === t.id
                                                ? 'bg-brand-soft border-brand-accent text-brand-primary font-semibold'
                                                : 'bg-white border-neutral-200 text-neutral-600'
                                        }`}
                                    >
                                        {t.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Price Range */}
                        <div className="space-y-2">
                            <div className="text-xs font-medium text-neutral-500">Price Range</div>
                            <div className="flex flex-wrap gap-2 text-xs">
                                {[
                                    { id: 'any' as const, label: 'Any Price' },
                                    { id: 'under-600' as const, label: 'Under ₹600' },
                                    { id: '600-2000' as const, label: '₹600 – ₹2,000' },
                                    { id: '2000-plus' as const, label: '₹2,000+' },
                                ].map((p) => (
                                    <button
                                        key={p.id}
                                        type="button"
                                        onClick={() => setPriceFilter(p.id)}
                                        className={`px-3.5 py-1.5 rounded-full border ${
                                            priceFilter === p.id
                                                ? 'bg-brand-soft border-brand-accent text-brand-primary font-semibold'
                                                : 'bg-white border-neutral-200 text-neutral-600'
                                        }`}
                                    >
                                        {p.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Material / Scale */}
                        <div className="space-y-2">
                            <div className="text-xs font-medium text-neutral-500">
                                Material / Scale
                            </div>
                            <div className="flex flex-wrap gap-2 text-xs">
                                {['All', 'Acrylic', 'Wooden', 'Metal', '1:24', '1:32'].map((m) => (
                                    <button
                                        key={m}
                                        type="button"
                                        onClick={() => setMaterialFilter(m)}
                                        className={`px-3.5 py-1.5 rounded-full border ${
                                            materialFilter === m
                                                ? 'bg-brand-soft border-brand-accent text-brand-primary font-semibold'
                                                : 'bg-white border-neutral-200 text-neutral-600'
                                        }`}
                                    >
                                        {m === '1:24' || m === '1:32' ? `Scale ${m}` : m}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Occasion */}
                        <div className="space-y-2">
                            <div className="text-xs font-medium text-neutral-500">Occasion</div>
                            <div className="flex flex-wrap gap-2 text-xs">
                                <button
                                    type="button"
                                    onClick={() => setOccasionFilter('all')}
                                    className={`px-3.5 py-1.5 rounded-full border ${
                                        occasionFilter === 'all'
                                            ? 'bg-brand-soft border-brand-accent text-brand-primary font-semibold'
                                            : 'bg-white border-neutral-200 text-neutral-600'
                                    }`}
                                >
                                    All Occasions
                                </button>
                                {occasions.map((occ) => (
                                    <button
                                        key={occ.id}
                                        type="button"
                                        onClick={() => setOccasionFilter(occ.id)}
                                        className={`px-3.5 py-1.5 rounded-full border ${
                                            occasionFilter === occ.id
                                                ? 'bg-brand-soft border-brand-accent text-brand-primary font-semibold'
                                                : 'bg-white border-neutral-200 text-neutral-600'
                                        }`}
                                    >
                                        {occ.title}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-3 pt-3 border-t border-neutral-100">
                            <button
                                type="button"
                                onClick={resetAllFilters}
                                className="flex-1 py-2.5 rounded-full border border-neutral-200 text-xs font-semibold text-neutral-600"
                            >
                                Reset
                            </button>
                            <button
                                type="button"
                                onClick={() => setFilterSheetOpen(false)}
                                className="flex-1 py-2.5 rounded-full bg-brand-accent text-white text-xs font-semibold hover:bg-brand-primary transition-colors"
                            >
                                Show {filteredProducts.length} Results
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
