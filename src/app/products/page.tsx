import { Suspense } from 'react';
import { ProductsBrowser } from '@/components/ProductsBrowser';

export default function ProductsPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-white flex items-center justify-center text-xs text-neutral-500">
                    Loading products...
                </div>
            }
        >
            <ProductsBrowser />
        </Suspense>
    );
}
