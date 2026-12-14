"use client";

import { useState, useEffect } from 'react';
import Image from 'next/image';
import {
    Plus,
    Pencil,
    Trash2,
    Package,
    CalendarHeart,
    Grid3x3,
    Wand2,
    Sparkles,
    Search,
    PackageCheck,
} from 'lucide-react';
import { useCatalog } from '@/context/CatalogContext';
import { Product, StoreCategory, StoreOccasion } from '@/types/products';
import { WorkshopBox, WorkshopFiller } from '@/data/workshop';
import type { StoryGroup, StorySettings } from '@/lib/catalog-store';
import { ProductEditorModal } from '@/components/admin/ProductEditorModal';
import { CategoryOccasionManager } from '@/components/admin/CategoryOccasionManager';
import { WorkshopManager } from '@/components/admin/WorkshopManager';
import { PromoEventsManager } from '@/components/admin/PromoEventsManager';
import { StoriesManager } from '@/components/admin/StoriesManager';
import { OrdersManager } from '@/components/admin/OrdersManager';
import { useAuth } from '@/context/AuthContext';

type StudioTab = 'products' | 'rentals' | 'orders' | 'stories' | 'categories' | 'workshop' | 'events';

export default function AdminPage() {
    const {
        products,
        categories,
        occasions,
        boxes,
        fillers,
        stories,
        storySettings,
        setProducts,
        setCategories,
        setOccasions,
        setBoxes,
        setFillers,
        setStories,
        setStorySettings,
        refreshCatalog,
    } = useCatalog();

    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [pinInput, setPinInput] = useState('');
    const [pinError, setPinError] = useState('');

    const [activeTab, setActiveTab] = useState<StudioTab>('products');
    const [productFilter, setProductFilter] = useState('All');
    const [searchTerm, setSearchTerm] = useState('');
    const [statusBanner, setStatusBanner] = useState('');

    const [modalOpen, setModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<Product | null>(null);
    const [modalDefaultType, setModalDefaultType] = useState<'shop' | 'rental'>('shop');

    const { isAdmin } = useAuth();

    useEffect(() => {
        if (sessionStorage.getItem('admin_authenticated') === 'true' || isAdmin) {
            setIsAuthenticated(true);
        }
    }, [isAdmin]);

    const notify = (msg: string) => {
        setStatusBanner(msg);
        setTimeout(() => setStatusBanner(''), 2500);
    };

    const handlePinSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setPinError('');
        try {
            const res = await fetch('/api/admin/auth', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ pin: pinInput }),
            });
            const data = await res.json();
            if (res.ok && data.success) {
                setIsAuthenticated(true);
                sessionStorage.setItem('admin_authenticated', 'true');
            } else {
                setPinError(data.error || 'Incorrect PIN');
            }
        } catch {
            setPinError('Failed to verify PIN');
        }
    };

    const handleLogout = () => {
        setIsAuthenticated(false);
        sessionStorage.removeItem('admin_authenticated');
        setPinInput('');
    };

    const handleSaveProduct = async (item: Product, isNew: boolean) => {
        const res = await fetch('/api/catalog', {
            method: isNew ? 'POST' : 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ product: item }),
        });
        const data = await res.json();
        if (res.ok && data.success) {
            setProducts(data.products);
            setModalOpen(false);
            setEditingItem(null);
            notify(isNew ? `Added "${item.name}"` : `Updated "${item.name}"`);
        } else {
            alert(data.error || 'Failed to save item');
        }
    };

    const handleDeleteProduct = async (id: string, itemName: string) => {
        if (!confirm(`Delete "${itemName}"?`)) return;
        const res = await fetch(`/api/catalog?id=${encodeURIComponent(id)}`, {
            method: 'DELETE',
        });
        const data = await res.json();
        if (res.ok && data.success) {
            setProducts(data.products);
            notify(`Deleted "${itemName}"`);
        }
    };

    const handleSaveMeta = async (
        nextCats: StoreCategory[],
        nextOccs: StoreOccasion[]
    ) => {
        const res = await fetch('/api/catalog', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ categories: nextCats, occasions: nextOccs }),
        });
        const data = await res.json();
        if (res.ok && data.success) {
            setCategories(data.categories);
            setOccasions(data.occasions);
            notify('Categories & occasions saved');
        }
    };

    const handleSaveWorkshop = async (
        nextBoxes: WorkshopBox[],
        nextFillers: WorkshopFiller[]
    ) => {
        const res = await fetch('/api/workshop', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ boxes: nextBoxes, fillers: nextFillers }),
        });
        const data = await res.json();
        if (res.ok && data.success) {
            setBoxes(data.boxes);
            setFillers(data.fillers);
            notify('Workshop inventory updated');
        }
    };

    const handleSaveStories = async (
        nextStories: StoryGroup[],
        nextSettings: StorySettings
    ) => {
        const res = await fetch('/api/stories', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ stories: nextStories, settings: nextSettings }),
        });
        const data = await res.json();
        if (res.ok && data.success) {
            setStories(data.stories);
            setStorySettings(data.settings);
            notify('Stories updated');
        }
    };

    // PIN Screen
    if (!isAuthenticated) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center p-4">
                <div className="bg-white rounded-3xl border border-brand-border shadow-xl p-8 w-full max-w-sm">
                    <div className="text-center mb-6">
                        <div className="relative w-20 h-20 mx-auto mb-4 bg-white rounded-full overflow-hidden shadow-sm border border-brand-accent/40">
                            <Image
                                src="/images/logo.png"
                                alt="Hamper World Logo"
                                fill
                                sizes="80px"
                                className="object-contain p-1"
                            />
                        </div>
                        <h1 className="text-2xl font-serif font-semibold text-neutral-900">
                            Hamper World Studio
                        </h1>
                        <p className="text-neutral-500 text-xs mt-1">
                            Enter admin PIN to manage catalog, rentals &amp; workshop
                        </p>
                    </div>

                    <form onSubmit={handlePinSubmit}>
                        <input
                            type="password"
                            value={pinInput}
                            onChange={(e) => setPinInput(e.target.value)}
                            placeholder="Enter PIN"
                            className="w-full px-4 py-3 border border-brand-border rounded-2xl text-center text-lg tracking-widest focus:outline-none focus:border-brand-accent"
                            autoFocus
                        />
                        {pinError && (
                            <p className="text-red-500 text-xs text-center mt-2">{pinError}</p>
                        )}
                        <button
                            type="submit"
                            className="w-full mt-4 py-3 bg-brand-accent text-white rounded-full text-xs font-semibold uppercase tracking-widest hover:bg-brand-primary transition-colors"
                        >
                            Unlock Studio
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    const shopProducts = products.filter((p) => p.itemType !== 'rental');
    const rentalItems = products.filter((p) => p.itemType === 'rental');

    const visibleShopProducts = shopProducts.filter((p) => {
        const matchesSearch =
            !searchTerm.trim() ||
            p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (p.collectionTag || '').toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCat =
            productFilter === 'All' ||
            p.mainCategory === productFilter ||
            p.variants.some((v) => v.category === productFilter);
        return matchesSearch && matchesCat;
    });

    const openNewModal = (type: 'shop' | 'rental') => {
        setEditingItem(null);
        setModalDefaultType(type);
        setModalOpen(true);
    };

    const openEditModal = (item: Product) => {
        setEditingItem(item);
        setModalDefaultType(item.itemType === 'rental' ? 'rental' : 'shop');
        setModalOpen(true);
    };

    return (
        <div className="min-h-screen bg-white pb-24 md:pb-12">
            {/* Studio Header */}
            <header className="bg-white border-b border-brand-border sticky top-20 z-30">
                <div className="container mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="relative w-10 h-10 bg-white rounded-full overflow-hidden border border-brand-accent/40 shrink-0">
                            <Image
                                src="/images/logo.png"
                                alt="Hamper World Logo"
                                fill
                                sizes="40px"
                                className="object-contain p-0.5"
                            />
                        </div>
                        <div className="min-w-0">
                            <h1 className="text-base sm:text-xl font-serif font-semibold text-brand-primary truncate">
                                Hamper World Studio
                            </h1>
                            <p className="text-xs text-neutral-500 truncate">
                                Manage Products, Rentals, Categories &amp; Workshop
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                        {statusBanner && (
                            <span className="hidden sm:inline-block px-3 py-1 rounded-full bg-brand-soft border border-brand-border text-xs font-medium text-brand-primary">
                                {statusBanner}
                            </span>
                        )}
                        <button
                            type="button"
                            onClick={() => openNewModal(activeTab === 'rentals' ? 'rental' : 'shop')}
                            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brand-accent text-white text-xs font-semibold hover:bg-brand-primary transition-colors"
                        >
                            <Plus className="w-3.5 h-3.5" />
                            {activeTab === 'rentals' ? 'Add Rental' : 'Add Product'}
                        </button>
                        <button
                            type="button"
                            onClick={refreshCatalog}
                            className="px-3 py-1.5 rounded-full border border-neutral-200 text-xs text-neutral-600 hover:border-brand-border"
                        >
                            Sync
                        </button>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="px-3 py-1.5 text-xs text-neutral-500 hover:text-neutral-900"
                        >
                            Logout
                        </button>
                    </div>
                </div>

                {/* 5-Tab Navigation Bar */}
                <div className="container mx-auto px-4 flex gap-5 overflow-x-auto text-xs border-t border-neutral-100" style={{ scrollbarWidth: 'none' }}>
                    {[
                        { id: 'products' as const, label: `Products (${shopProducts.length})` },
                        { id: 'rentals' as const, label: `Event Rentals (${rentalItems.length})` },
                        { id: 'orders' as const, label: 'Orders' },
                        { id: 'stories' as const, label: `Stories (${stories.length})` },
                        { id: 'categories' as const, label: 'Categories & Occasions' },
                        { id: 'workshop' as const, label: `Workshop (${boxes.length + fillers.length})` },
                        { id: 'events' as const, label: 'Promo Events' },
                    ].map((tab) => {
                        const on = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setActiveTab(tab.id)}
                                className={`py-3 whitespace-nowrap transition-colors border-b-2 ${
                                    on
                                        ? 'border-brand-accent text-brand-primary font-semibold'
                                        : 'border-transparent text-neutral-500 hover:text-neutral-900'
                                }`}
                            >
                                {tab.label}
                            </button>
                        );
                    })}
                </div>
            </header>

            {statusBanner && (
                <div className="sm:hidden mx-4 mt-3 px-4 py-2 rounded-xl bg-brand-soft border border-brand-border text-xs font-medium text-brand-primary text-center">
                    {statusBanner}
                </div>
            )}

            {/* Main Studio Content */}
            <main className="container mx-auto px-4 py-6 max-w-6xl">
                {/* TAB 1: PRODUCTS */}
                {activeTab === 'products' && (
                    <div className="space-y-5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="relative flex-1 max-w-sm">
                                <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="Search hampers, Korean cute, metal cars..."
                                    className="w-full pl-9 pr-4 py-2 rounded-full border border-neutral-200 text-xs sm:text-sm focus:outline-none focus:border-brand-accent"
                                />
                            </div>

                            <div className="flex gap-2 overflow-x-auto pb-1 text-xs" style={{ scrollbarWidth: 'none' }}>
                                {['All', 'korean', 'cars', 'hampers', 'Acrylic', 'Wooden', 'Metal', 'special'].map((f) => {
                                    const label =
                                        f === 'korean'
                                            ? 'Korean Cute'
                                            : f === 'cars'
                                            ? 'Metal Cars'
                                            : f === 'hampers'
                                            ? 'All Hampers'
                                            : f === 'special'
                                            ? 'Special'
                                            : f;
                                    const on = productFilter === f;
                                    return (
                                        <button
                                            key={f}
                                            type="button"
                                            onClick={() => setProductFilter(f)}
                                            className={`px-3 py-1.5 rounded-full border whitespace-nowrap transition-colors ${
                                                on
                                                    ? 'bg-brand-soft border-brand-accent text-brand-primary font-semibold'
                                                    : 'bg-white border-neutral-200 text-neutral-600'
                                            }`}
                                        >
                                            {label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                            {visibleShopProducts.map((p) => {
                                const minPrice = p.variants.length
                                    ? Math.min(...p.variants.map((v) => v.price))
                                    : 0;
                                return (
                                    <div
                                        key={p.id}
                                        className="p-3.5 rounded-2xl border border-brand-border bg-white flex items-center justify-between gap-3"
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-brand-soft border border-brand-border shrink-0">
                                                <Image
                                                    src={p.imageUrl}
                                                    alt={p.name}
                                                    fill
                                                    sizes="56px"
                                                    className="object-cover"
                                                />
                                            </div>
                                            <div className="min-w-0">
                                                <div className="text-xs sm:text-sm font-semibold text-neutral-900 truncate">
                                                    {p.name}
                                                </div>
                                                <div className="text-xs text-neutral-500 truncate mt-0.5">
                                                    {p.collectionTag || p.mainCategory} • {p.variants.length} variant(s) • from ₹{minPrice}
                                                </div>
                                                {p.occasions && p.occasions.length > 0 && (
                                                    <div className="text-[11px] text-brand-primary truncate mt-0.5">
                                                        Occasions: {p.occasions.join(', ')}
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-1.5 shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => openEditModal(p)}
                                                className="p-2 rounded-xl bg-brand-soft text-brand-primary hover:bg-brand-border/50"
                                                aria-label={`Edit ${p.name}`}
                                            >
                                                <Pencil className="w-4 h-4" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDeleteProduct(p.id, p.name)}
                                                className="p-2 rounded-xl border border-neutral-200 text-neutral-400 hover:text-red-500 hover:border-red-200"
                                                aria-label={`Delete ${p.name}`}
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* TAB 2: EVENT RENTALS */}
                {activeTab === 'rentals' && (
                    <div className="space-y-5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                                <h2 className="font-serif text-lg font-semibold text-neutral-900">
                                    Event Rental Setups
                                </h2>
                                <p className="text-xs text-neutral-500">
                                    Tag setups with Occasions (Bride to Be, Groom to Be, Anniversary) so `/rentals` filters them accordingly.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => openNewModal('rental')}
                                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-brand-accent text-white text-xs font-semibold hover:bg-brand-primary transition-colors"
                            >
                                <Plus className="w-3.5 h-3.5" />
                                Add Event Rental
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                            {rentalItems.map((r) => {
                                const minPrice = r.variants.length
                                    ? Math.min(...r.variants.map((v) => v.price))
                                    : 0;
                                return (
                                    <div
                                        key={r.id}
                                        className="p-4 rounded-2xl border border-brand-border bg-white flex items-center justify-between gap-3"
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-brand-soft border border-brand-border shrink-0">
                                                <Image
                                                    src={r.imageUrl}
                                                    alt={r.name}
                                                    fill
                                                    sizes="56px"
                                                    className="object-cover"
                                                />
                                            </div>
                                            <div className="min-w-0">
                                                <div className="flex flex-wrap gap-1 mb-1">
                                                    {(r.occasions || []).map((o) => (
                                                        <span
                                                            key={o}
                                                            className="px-2 py-0.5 rounded-full bg-brand-soft border border-brand-border text-[11px] font-semibold text-brand-primary capitalize"
                                                        >
                                                            {o}
                                                        </span>
                                                    ))}
                                                </div>
                                                <div className="text-xs sm:text-sm font-semibold text-neutral-900 truncate">
                                                    {r.name}
                                                </div>
                                                <div className="text-xs text-neutral-500 mt-0.5">
                                                    ₹{minPrice} / day • {r.variants.length} package(s)
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-1.5 shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => openEditModal(r)}
                                                className="p-2 rounded-xl bg-brand-soft text-brand-primary hover:bg-brand-border/50"
                                                aria-label={`Edit ${r.name}`}
                                            >
                                                <Pencil className="w-4 h-4" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDeleteProduct(r.id, r.name)}
                                                className="p-2 rounded-xl border border-neutral-200 text-neutral-400 hover:text-red-500 hover:border-red-200"
                                                aria-label={`Delete ${r.name}`}
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* TAB 3: STORIES */}
                {activeTab === 'stories' && (
                    <StoriesManager
                        stories={stories}
                        settings={storySettings}
                        onSaveStories={handleSaveStories}
                    />
                )}

                {/* TAB 4: CATEGORIES & OCCASIONS */}
                {activeTab === 'categories' && (
                    <CategoryOccasionManager
                        categories={categories}
                        occasions={occasions}
                        onSaveMeta={handleSaveMeta}
                    />
                )}

                {/* TAB 4: WORKSHOP */}
                {activeTab === 'workshop' && (
                    <WorkshopManager
                        boxes={boxes}
                        fillers={fillers}
                        onSaveWorkshop={handleSaveWorkshop}
                    />
                )}

                {/* TAB 5: PROMO EVENTS */}
                {activeTab === 'events' && <PromoEventsManager />}

                {/* TAB 6: CUSTOMER ORDERS & RENTALS */}
                {activeTab === 'orders' && <OrdersManager />}
            </main>

            {/* Mobile Sticky Studio Action Bar */}
            <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 backdrop-blur-lg border-t border-brand-border px-2 flex items-center justify-around shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
                <button
                    type="button"
                    onClick={() => setActiveTab('products')}
                    className={`flex flex-col items-center gap-0.5 text-[11px] ${
                        activeTab === 'products' ? 'text-brand-primary font-semibold' : 'text-neutral-400'
                    }`}
                >
                    <Package className="w-4 h-4" />
                    <span>Products</span>
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab('rentals')}
                    className={`flex flex-col items-center gap-0.5 text-[11px] ${
                        activeTab === 'rentals' ? 'text-brand-primary font-semibold' : 'text-neutral-400'
                    }`}
                >
                    <CalendarHeart className="w-4 h-4" />
                    <span>Rentals</span>
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className={`flex flex-col items-center gap-0.5 text-[11px] ${
                        activeTab === 'orders' ? 'text-brand-primary font-semibold' : 'text-neutral-400'
                    }`}
                >
                    <PackageCheck className="w-4 h-4" />
                    <span>Orders</span>
                </button>
                <button
                    type="button"
                    onClick={() => openNewModal(activeTab === 'rentals' ? 'rental' : 'shop')}
                    className="px-3.5 py-2 rounded-full bg-brand-accent text-white text-xs font-semibold shadow-sm inline-flex items-center gap-1"
                >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab('categories')}
                    className={`flex flex-col items-center gap-0.5 text-[11px] ${
                        activeTab === 'categories' ? 'text-brand-primary font-semibold' : 'text-neutral-400'
                    }`}
                >
                    <Grid3x3 className="w-4 h-4" />
                    <span>Cats</span>
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab('workshop')}
                    className={`flex flex-col items-center gap-0.5 text-[11px] ${
                        activeTab === 'workshop' ? 'text-brand-primary font-semibold' : 'text-neutral-400'
                    }`}
                >
                    <Wand2 className="w-4 h-4" />
                    <span>Workshop</span>
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab('stories')}
                    className={`flex flex-col items-center gap-0.5 text-[11px] ${
                        activeTab === 'stories' ? 'text-brand-primary font-semibold' : 'text-neutral-400'
                    }`}
                >
                    <Sparkles className="w-4 h-4" />
                    <span>Stories</span>
                </button>
            </div>

            {/* Product / Rental Modal */}
            {modalOpen && (
                <ProductEditorModal
                    initialProduct={editingItem}
                    defaultType={modalDefaultType}
                    categories={categories}
                    occasions={occasions}
                    onSave={handleSaveProduct}
                    onCancel={() => {
                        setModalOpen(false);
                        setEditingItem(null);
                    }}
                />
            )}
        </div>
    );
}
