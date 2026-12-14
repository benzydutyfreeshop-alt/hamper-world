"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, CalendarHeart, Wand2, Grid3x3, ShoppingBag } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { cn } from '@/lib/utils';

export function MobileNav() {
    const pathname = usePathname();
    const { openCart, totalItems } = useCart();

    if (pathname?.startsWith('/admin')) {
        return null;
    }

    const navItems = [
        { label: 'Home', href: '/', icon: Home, match: (p: string) => p === '/' },
        { label: 'Rentals', href: '/rentals', icon: CalendarHeart, match: (p: string) => p.startsWith('/rentals') },
        { label: 'Workshop', href: '/workshop', icon: Wand2, match: (p: string) => p.startsWith('/workshop') },
        {
            label: 'Products',
            href: '/products',
            icon: Grid3x3,
            match: (p: string) => p === '/products' || p.startsWith('/search') || p.startsWith('/collection'),
        },
    ];

    return (
        <div className="md:hidden fixed bottom-0 left-0 z-50 w-full h-16 bg-white/95 backdrop-blur-lg border-t border-brand-border px-4 flex items-center justify-around shadow-[0_-4px_20px_rgba(0,0,0,0.04)]">
            {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname ? item.match(pathname) : false;

                return (
                    <Link
                        key={item.label}
                        href={item.href}
                        className={cn(
                            "flex flex-col items-center justify-center gap-1 transition-colors",
                            isActive ? "text-brand-primary font-semibold" : "text-neutral-400 hover:text-neutral-900"
                        )}
                    >
                        <Icon className={cn("w-5 h-5", isActive && "stroke-[2px]")} />
                        <span className="text-[11px] tracking-tight">
                            {item.label}
                        </span>
                    </Link>
                );
            })}

            {/* Bag Button */}
            <button
                onClick={openCart}
                className="flex flex-col items-center justify-center gap-1 text-neutral-500 hover:text-brand-primary relative transition-transform active:scale-95"
            >
                <div className="relative">
                    <ShoppingBag className="w-5 h-5" />
                    {totalItems > 0 && (
                        <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-brand-accent text-[10px] font-bold text-white ring-2 ring-white">
                            {totalItems}
                        </span>
                    )}
                </div>
                <span className="text-[11px] tracking-tight">Bag</span>
            </button>
        </div>
    );
}
