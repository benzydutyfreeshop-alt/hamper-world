"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import {
    Product,
    StoreCategory,
    StoreOccasion,
    products as staticProducts,
    initialCategories,
    initialOccasions,
} from '@/types/products';
import {
    WorkshopBox,
    WorkshopFiller,
    WORKSHOP_BOXES,
    WORKSHOP_FILLERS,
} from '@/data/workshop';
import storiesJson from '@/data/stories.json';
import type { StoryGroup, StorySettings } from '@/lib/catalog-store';

interface CatalogContextType {
    products: Product[];
    categories: StoreCategory[];
    occasions: StoreOccasion[];
    boxes: WorkshopBox[];
    fillers: WorkshopFiller[];
    stories: StoryGroup[];
    storySettings: StorySettings;
    isLoaded: boolean;
    refreshCatalog: () => Promise<void>;
    setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
    setCategories: React.Dispatch<React.SetStateAction<StoreCategory[]>>;
    setOccasions: React.Dispatch<React.SetStateAction<StoreOccasion[]>>;
    setBoxes: React.Dispatch<React.SetStateAction<WorkshopBox[]>>;
    setFillers: React.Dispatch<React.SetStateAction<WorkshopFiller[]>>;
    setStories: React.Dispatch<React.SetStateAction<StoryGroup[]>>;
    setStorySettings: React.Dispatch<React.SetStateAction<StorySettings>>;
}

const CatalogContext = createContext<CatalogContextType | undefined>(undefined);

export function CatalogProvider({ children }: { children: ReactNode }) {
    const [products, setProducts] = useState<Product[]>(staticProducts);
    const [categories, setCategories] = useState<StoreCategory[]>(initialCategories);
    const [occasions, setOccasions] = useState<StoreOccasion[]>(initialOccasions);
    const [boxes, setBoxes] = useState<WorkshopBox[]>(WORKSHOP_BOXES);
    const [fillers, setFillers] = useState<WorkshopFiller[]>(WORKSHOP_FILLERS);
    const [stories, setStories] = useState<StoryGroup[]>(storiesJson.stories as StoryGroup[]);
    const [storySettings, setStorySettings] = useState<StorySettings>(
        storiesJson.settings as StorySettings
    );
    const [isLoaded, setIsLoaded] = useState(false);

    const refreshCatalog = useCallback(async () => {
        try {
            const [catRes, wsRes, stRes] = await Promise.all([
                fetch('/api/catalog', { cache: 'no-store' }),
                fetch('/api/workshop', { cache: 'no-store' }),
                fetch('/api/stories', { cache: 'no-store' }),
            ]);

            if (catRes.ok) {
                const catData = await catRes.json();
                if (Array.isArray(catData.products)) setProducts(catData.products);
                if (Array.isArray(catData.categories)) setCategories(catData.categories);
                if (Array.isArray(catData.occasions)) setOccasions(catData.occasions);
            }
            if (wsRes.ok) {
                const wsData = await wsRes.json();
                if (Array.isArray(wsData.boxes)) setBoxes(wsData.boxes);
                if (Array.isArray(wsData.fillers)) setFillers(wsData.fillers);
            }
            if (stRes.ok) {
                const stData = await stRes.json();
                if (Array.isArray(stData.stories)) setStories(stData.stories);
                if (stData.settings) setStorySettings(stData.settings);
            }
        } catch (err) {
            console.error('Failed to refresh live catalog:', err);
        } finally {
            setIsLoaded(true);
        }
    }, []);

    useEffect(() => {
        refreshCatalog();
    }, [refreshCatalog]);

    return (
        <CatalogContext.Provider
            value={{
                products,
                categories,
                occasions,
                boxes,
                fillers,
                stories,
                storySettings,
                isLoaded,
                refreshCatalog,
                setProducts,
                setCategories,
                setOccasions,
                setBoxes,
                setFillers,
                setStories,
                setStorySettings,
            }}
        >
            {children}
        </CatalogContext.Provider>
    );
}

export function useCatalog() {
    const ctx = useContext(CatalogContext);
    if (!ctx) {
        throw new Error('useCatalog must be used within a CatalogProvider');
    }
    return ctx;
}
