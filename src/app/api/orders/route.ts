import { NextRequest, NextResponse } from 'next/server';
import {
    readOrdersFromStore,
    createOrderInStore,
    updateOrderInStore,
} from '@/lib/orders-store';
import { Order } from '@/types/orders';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const all = searchParams.get('all') === 'true';
    const userId = searchParams.get('userId') || undefined;
    const email = searchParams.get('email') || undefined;

    const orders = await readOrdersFromStore({ all, userId, email });
    return NextResponse.json(
        { orders },
        { headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const order: Order = body.order;

        if (!order || !order.customerName || !order.phone) {
            return NextResponse.json(
                { success: false, error: 'Customer name and phone are required' },
                { status: 400 }
            );
        }

        const saved = await createOrderInStore(order);
        return NextResponse.json({ success: true, order: saved });
    } catch (err) {
        console.error('Orders POST error:', err);
        return NextResponse.json(
            { success: false, error: 'Failed to create order' },
            { status: 500 }
        );
    }
}

export async function PUT(request: NextRequest) {
    try {
        const body = await request.json();
        const { id, ...patch } = body;

        if (!id) {
            return NextResponse.json(
                { success: false, error: 'Missing order id' },
                { status: 400 }
            );
        }

        const orders = await updateOrderInStore(id, patch);
        return NextResponse.json({ success: true, orders });
    } catch (err) {
        console.error('Orders PUT error:', err);
        return NextResponse.json(
            { success: false, error: 'Failed to update order' },
            { status: 500 }
        );
    }
}
