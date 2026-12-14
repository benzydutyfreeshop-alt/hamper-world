"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { Product } from "@/types/products";

const CART_STORAGE_KEY = "hw_cart_v1";

export interface CartItem {
    product: Product;
    selectedVariant: { size: string; price: number; category: string };
    quantity: number;
}

interface CartContextType {
    items: CartItem[];
    isOpen: boolean;
    openCart: () => void;
    closeCart: () => void;
    addToCart: (product: Product, size: string, price: number, category: string, quantity?: number) => void;
    removeFromCart: (productId: string, size: string, category: string) => void;
    updateQuantity: (productId: string, size: string, category: string, quantity: number) => void;
    clearCart: () => void;
    totalItems: number;
    totalPrice: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
    const [items, setItems] = useState<CartItem[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [hydrated, setHydrated] = useState(false);

    useEffect(() => {
        try {
            const raw = localStorage.getItem(CART_STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) setItems(parsed);
            }
        } catch {}
        setHydrated(true);
    }, []);

    useEffect(() => {
        if (!hydrated) return;
        try {
            localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
        } catch {}
    }, [items, hydrated]);

    const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);
    const totalPrice = items.reduce((acc, item) => acc + (item.selectedVariant.price * item.quantity), 0);

    const openCart = () => setIsOpen(true);
    const closeCart = () => setIsOpen(false);
    const clearCart = () => setItems([]);

    const addToCart = (product: Product, size: string, price: number, category: string, quantity: number = 1) => {
        setItems(prev => {
            // Check based on ID + Size + Category
            const existing = prev.find(item =>
                item.product.id === product.id &&
                item.selectedVariant.size === size &&
                item.selectedVariant.category === category
            );

            if (existing) {
                return prev.map(item =>
                    (item.product.id === product.id && item.selectedVariant.size === size && item.selectedVariant.category === category)
                        ? { ...item, quantity: item.quantity + quantity }
                        : item
                );
            }
            return [...prev, { product, selectedVariant: { size, price, category }, quantity }];
        });
        // setIsOpen(true); // User wants to add multiple items without popup
    };

    const removeFromCart = (productId: string, size: string, category: string) => {
        setItems(prev => prev.filter(item => !(
            item.product.id === productId &&
            item.selectedVariant.size === size &&
            item.selectedVariant.category === category
        )));
    };

    const updateQuantity = (productId: string, size: string, category: string, quantity: number) => {
        if (quantity <= 0) {
            removeFromCart(productId, size, category);
            return;
        }
        setItems(prev => prev.map(item =>
            (item.product.id === productId && item.selectedVariant.size === size && item.selectedVariant.category === category)
                ? { ...item, quantity }
                : item
        ));
    };

    return (
        <CartContext.Provider value={{
            items,
            isOpen,
            openCart,
            closeCart,
            addToCart,
            removeFromCart,
            updateQuantity,
            clearCart,
            totalItems,
            totalPrice
        }}>
            {children}
        </CartContext.Provider>
    );
}

export const useCart = () => {
    const context = useContext(CartContext);
    if (context === undefined) {
        throw new Error("useCart must be used within a CartProvider");
    }
    return context;
};
