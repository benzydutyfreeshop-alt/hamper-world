import { NextRequest, NextResponse } from 'next/server';
import {
    readProducts,
    upsertProductInStore,
    deleteProductInStore,
    readCategoriesAndOccasions,
    writeCategoriesAndOccasions,
} from '@/lib/catalog-store';
import { Product } from '@/types/products';

export const dynamic = 'force-dynamic';

export async function GET() {
    const [products, meta] = await Promise.all([
        readProducts(),
        readCategoriesAndOccasions(),
    ]);

    return NextResponse.json(
        {
            products,
            categories: meta.categories,
            occasions: meta.occasions,
        },
        {
            headers: {
                'Cache-Control': 'no-store, max-age=0',
            },
        }
    );
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const item: Product = body.product;

        if (!item || !item.id || !item.name) {
            return NextResponse.json(
                { success: false, error: 'Product id and name are required' },
                { status: 400 }
            );
        }

        const list = await readProducts();
        if (list.some((p) => p.id === item.id)) {
            item.id = `${item.id}-${Date.now()}`;
        }

        const updated = await upsertProductInStore(item);
        return NextResponse.json({ success: true, product: item, products: updated });
    } catch (err) {
        console.error('Catalog POST error:', err);
        return NextResponse.json(
            { success: false, error: 'Failed to save product' },
            { status: 500 }
        );
    }
}

export async function PUT(request: NextRequest) {
    try {
        const body = await request.json();

        if (body.categories || body.occasions) {
            const current = await readCategoriesAndOccasions();
            const nextMeta = {
                categories: body.categories ?? current.categories,
                occasions: body.occasions ?? current.occasions,
            };
            await writeCategoriesAndOccasions(nextMeta);
            return NextResponse.json({ success: true, ...nextMeta });
        }

        const item: Product = body.product;
        if (!item || !item.id) {
            return NextResponse.json(
                { success: false, error: 'Product payload missing id' },
                { status: 400 }
            );
        }

        const updated = await upsertProductInStore(item);
        return NextResponse.json({ success: true, product: item, products: updated });
    } catch (err) {
        console.error('Catalog PUT error:', err);
        return NextResponse.json(
            { success: false, error: 'Failed to update catalog' },
            { status: 500 }
        );
    }
}

export async function DELETE(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json(
                { success: false, error: 'Missing product id' },
                { status: 400 }
            );
        }

        const updated = await deleteProductInStore(id);
        return NextResponse.json({ success: true, products: updated });
    } catch (err) {
        console.error('Catalog DELETE error:', err);
        return NextResponse.json(
            { success: false, error: 'Failed to delete product' },
            { status: 500 }
        );
    }
}
