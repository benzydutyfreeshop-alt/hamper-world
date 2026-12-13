import productsData from '@/data/products.json';
import categoriesData from '@/data/categories.json';

export type VariantCategory = string;
export type MainCategory = string;
export type OccasionId = string;

export interface Variant {
    size: string;
    price: number;
    category: VariantCategory;
    colorHex?: string;
}

export interface Product {
    id: string;
    name: string;
    description: string;
    imageUrl: string;
    itemType?: 'shop' | 'rental';
    mainCategory?: MainCategory;
    occasions?: OccasionId[];
    collectionTag?: string;
    eventTags?: string[];
    valentineCategory?: string;
    notes: {
        top: string;
        heart: string;
        base: string;
    };
    variants: Variant[];
}

export interface StoreCategory {
    id: string;
    name: string;
    subtitle: string;
    description: string;
    icon: string;
    href: string;
}

export interface StoreOccasion {
    id: string;
    title: string;
    subtitle: string;
}

export const products: Product[] = productsData as unknown as Product[];
export const initialCategories: StoreCategory[] = categoriesData.categories as StoreCategory[];
export const initialOccasions: StoreOccasion[] = categoriesData.occasions as StoreOccasion[];
