'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Heart, Filter, X, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { useCatalog } from '@/context/CatalogContext';
import { PersonalizationOptions } from '@/components/PersonalizationOptions';

interface Product {
    id: string;
    name: string;
    variants: Array<{
        size: string;
        price: number;
        category: string;
    }>;
    imageUrl: string;
    description?: string;
    valentineCategory?: string;
}

const categoryLabels: Record<string, string> = {
    him: 'For Him 💙',
    her: 'For Her 💗',
    kids: 'For Kids 🧸',
    couples: 'Couples 💑',
};

const bundleRanges: Record<string, { min: number; max: number; label: string }> = {
    budget: { min: 0, max: 500, label: 'Under ₹500' },
    popular: { min: 500, max: 1000, label: '₹500 - ₹1,000' },
    premium: { min: 1000, max: 2000, label: '₹1,000 - ₹2,000' },
    luxury: { min: 2000, max: Infinity, label: '₹2,000+' },
};

function ValentinesContent() {
    const { products } = useCatalog();
    const searchParams = useSearchParams();
    const forCategory = searchParams.get('for');
    const bundle = searchParams.get('bundle');

    const [selectedCategory, setSelectedCategory] = useState<string | null>(forCategory);
    const [selectedBundle, setSelectedBundle] = useState<string | null>(bundle);
    const [showFilters, setShowFilters] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

    useEffect(() => {
        setSelectedCategory(forCategory);
        setSelectedBundle(bundle);
    }, [forCategory, bundle]);

    // Filter products
    const filteredProducts = (products as Product[]).filter((product) => {
        // Category filter
        if (selectedCategory && product.valentineCategory !== selectedCategory) {
            return false;
        }

        // Price bundle filter
        if (selectedBundle) {
            const range = bundleRanges[selectedBundle];
            const minPrice = Math.min(...product.variants.map((v) => v.price));
            if (minPrice < range.min || minPrice >= range.max) {
                return false;
            }
        }

        return true;
    });

    const clearFilters = () => {
        setSelectedCategory(null);
        setSelectedBundle(null);
        window.history.pushState({}, '', '/collection/valentines');
    };

    const activeFilterCount = (selectedCategory ? 1 : 0) + (selectedBundle ? 1 : 0);

    return (
        <div className="min-h-screen bg-white">
            {/* Header */}
            <div className="bg-gradient-to-r from-pink-500 to-rose-500 text-white py-12 px-4">
                <div className="container mx-auto max-w-6xl text-center">
                    <span className="inline-flex items-center gap-2 px-4 py-1 bg-white/20 rounded-full text-sm mb-4">
                        <Heart className="w-4 h-4 fill-current" />
                        Valentine's Special Collection
                    </span>
                    <h1 className="text-3xl md:text-4xl font-bold mb-2">
                        Gifts Wrapped with Love
                    </h1>
                    <p className="text-pink-100 max-w-md mx-auto">
                        Curated hampers for everyone you cherish
                    </p>
                </div>
            </div>

            {/* Filter Bar */}
            <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-pink-100 py-4 px-4">
                <div className="container mx-auto max-w-6xl">
                    <div className="flex items-center justify-between gap-4">
                        {/* Active Filters */}
                        <div className="flex items-center gap-2 flex-wrap">
                            <button
                                onClick={() => setShowFilters(!showFilters)}
                                className="flex items-center gap-2 px-4 py-2 bg-pink-100 text-pink-700 rounded-full text-sm font-medium hover:bg-pink-200 transition-colors"
                            >
                                <Filter className="w-4 h-4" />
                                Filters
                                {activeFilterCount > 0 && (
                                    <span className="w-5 h-5 bg-pink-500 text-white rounded-full text-xs flex items-center justify-center">
                                        {activeFilterCount}
                                    </span>
                                )}
                            </button>

                            {selectedCategory && (
                                <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-100 text-blue-700 rounded-full text-sm">
                                    {categoryLabels[selectedCategory]}
                                    <button onClick={() => setSelectedCategory(null)}>
                                        <X className="w-3.5 h-3.5" />
                                    </button>
                                </span>
                            )}

                            {selectedBundle && (
                                <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-purple-100 text-purple-700 rounded-full text-sm">
                                    {bundleRanges[selectedBundle].label}
                                    <button onClick={() => setSelectedBundle(null)}>
                                        <X className="w-3.5 h-3.5" />
                                    </button>
                                </span>
                            )}

                            {activeFilterCount > 0 && (
                                <button
                                    onClick={clearFilters}
                                    className="text-sm text-gray-500 hover:text-gray-700 underline"
                                >
                                    Clear all
                                </button>
                            )}
                        </div>

                        <span className="text-sm text-gray-500">
                            {filteredProducts.length} products
                        </span>
                    </div>

                    {/* Expandable Filter Panel */}
                    {showFilters && (
                        <div className="mt-4 p-4 bg-gray-50 rounded-xl grid grid-cols-2 md:grid-cols-4 gap-4">
                            {/* Category Filters */}
                            <div>
                                <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">Category</h4>
                                <div className="space-y-1">
                                    {Object.entries(categoryLabels).map(([key, label]) => (
                                        <button
                                            key={key}
                                            onClick={() => setSelectedCategory(selectedCategory === key ? null : key)}
                                            className={`block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${selectedCategory === key
                                                    ? 'bg-pink-500 text-white'
                                                    : 'hover:bg-gray-100'
                                                }`}
                                        >
                                            {label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Price Filters */}
                            <div>
                                <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">Budget</h4>
                                <div className="space-y-1">
                                    {Object.entries(bundleRanges).map(([key, range]) => (
                                        <button
                                            key={key}
                                            onClick={() => setSelectedBundle(selectedBundle === key ? null : key)}
                                            className={`block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${selectedBundle === key
                                                    ? 'bg-purple-500 text-white'
                                                    : 'hover:bg-gray-100'
                                                }`}
                                        >
                                            {range.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Product Grid */}
            <div className="container mx-auto max-w-6xl py-8 px-4">
                {filteredProducts.length === 0 ? (
                    <div className="text-center py-16">
                        <Heart className="w-16 h-16 text-pink-200 mx-auto mb-4" />
                        <h3 className="text-xl font-semibold text-gray-700 mb-2">No products found</h3>
                        <p className="text-gray-500 mb-4">Try adjusting your filters</p>
                        <button
                            onClick={clearFilters}
                            className="px-4 py-2 bg-pink-500 text-white rounded-full text-sm font-medium hover:bg-pink-600"
                        >
                            Clear filters
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                        {filteredProducts.map((product) => (
                            <div
                                key={product.id}
                                className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300"
                            >
                                {/* Image */}
                                <div className="aspect-square relative overflow-hidden bg-gray-100">
                                    <img
                                        src={product.imageUrl}
                                        alt={product.name}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                    {/* Personalize Badge */}
                                    <button
                                        onClick={() => setSelectedProduct(product)}
                                        className="absolute bottom-2 right-2 px-2.5 py-1 bg-pink-500 text-white text-xs rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1"
                                    >
                                        <Heart className="w-3 h-3" />
                                        Personalize
                                    </button>
                                </div>

                                {/* Info */}
                                <div className="p-4">
                                    <h3 className="font-medium text-gray-900 mb-1 line-clamp-2">
                                        {product.name}
                                    </h3>
                                    <div className="flex items-center justify-between">
                                        <span className="text-pink-600 font-bold">
                                            ₹{Math.min(...product.variants.map((v) => v.price))}
                                        </span>
                                        <Link
                                            href={`/products/${product.id}`}
                                            className="text-sm text-gray-500 hover:text-pink-500"
                                        >
                                            View →
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Personalization Modal */}
            {selectedProduct && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                            <h3 className="font-semibold text-lg">{selectedProduct.name}</h3>
                            <button
                                onClick={() => setSelectedProduct(null)}
                                className="p-2 hover:bg-gray-100 rounded-full"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="p-6">
                            <PersonalizationOptions />
                            <div className="mt-6">
                                <Link
                                    href={`/products/${selectedProduct.id}`}
                                    className="block w-full py-3 bg-pink-500 text-white text-center rounded-xl font-medium hover:bg-pink-600 transition-colors"
                                >
                                    Continue to Product
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default function ValentinesCollectionPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center">
                <Heart className="w-8 h-8 text-pink-500 animate-pulse" />
            </div>
        }>
            <ValentinesContent />
        </Suspense>
    );
}
