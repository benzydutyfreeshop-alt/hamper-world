"use client";

import Image from 'next/image';
import Link from 'next/link';
import { Product } from '@/types/products';
import { useEventSafe } from '@/context/EventContext';

interface ProductCardProps {
    product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
    const { isEventActive, discountPercent, getDiscountedPrice } = useEventSafe();

    const lowestPrice = product.variants.length > 0
        ? Math.min(...product.variants.map(v => v.price))
        : 0;

    const discountedPrice = getDiscountedPrice(lowestPrice);
    const categories = Array.from(new Set(product.variants.map(v => v.category)));
    const swatches = product.variants
        .map(v => v.colorHex)
        .filter((hex): hex is string => Boolean(hex));
    const isRental = product.itemType === 'rental';

    return (
        <Link
            href={`/products/${product.id}`}
            className="group flex flex-col bg-white transition-all duration-300"
        >
            {/* Image Container */}
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-brand-soft border border-brand-border/80 group-hover:border-brand-accent transition-colors">
                <Image
                    src={product.imageUrl}
                    alt={product.name}
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                />

                {/* Quiet Top Label */}
                <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-white/95 backdrop-blur-sm border border-brand-border text-[11px] font-medium uppercase tracking-wider text-brand-primary">
                        {isRental ? 'Rental' : (categories[0] || 'Shop')}
                    </span>

                    {isEventActive && discountPercent > 0 && !isRental && (
                        <span className="px-2 py-0.5 rounded-full bg-brand-primary text-white text-[11px] font-semibold">
                            -{discountPercent}%
                        </span>
                    )}
                </div>

                {/* Variant Color Swatches */}
                {swatches.length > 0 && (
                    <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1.5 px-2 py-1 rounded-full bg-white/90 backdrop-blur-sm border border-black/5">
                        {swatches.slice(0, 4).map((hex, i) => (
                            <span
                                key={`${product.id}-sw-${i}`}
                                className="w-2.5 h-2.5 rounded-full border border-black/15"
                                style={{ backgroundColor: hex }}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Product Meta */}
            <div className="pt-3 space-y-1">
                <h3 className="text-xs md:text-sm font-medium text-neutral-900 leading-snug line-clamp-2 group-hover:text-brand-primary transition-colors">
                    {product.name}
                </h3>

                <p className="text-xs text-neutral-500 truncate">
                    {product.collectionTag || categories.join(' • ')}
                    {product.variants.length > 1 ? ` • ${product.variants.length} options` : ''}
                </p>

                {isEventActive && discountPercent > 0 && !isRental ? (
                    <div className="flex items-baseline gap-2 pt-0.5">
                        <span className="text-xs text-neutral-400 line-through">
                            ₹{lowestPrice}
                        </span>
                        <span className="text-xs md:text-sm font-semibold text-brand-primary">
                            from ₹{Math.round(discountedPrice)}
                        </span>
                    </div>
                ) : (
                    <p className="text-xs md:text-sm font-semibold text-brand-primary pt-0.5">
                        {isRental ? `₹${lowestPrice} / day` : `from ₹${lowestPrice}`}
                    </p>
                )}
            </div>
        </Link>
    );
}
