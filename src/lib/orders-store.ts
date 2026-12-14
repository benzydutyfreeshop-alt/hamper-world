import fs from 'node:fs/promises';
import path from 'node:path';
import { getSupabaseAdmin } from '@/lib/supabase';
import { Order, OrderStatus, PaymentStatus } from '@/types/orders';

const ORDERS_PATH = path.join(process.cwd(), 'src', 'data', 'orders.json');

interface OrderRow {
    id: string;
    order_number: string;
    user_id?: string | null;
    customer_name: string;
    phone: string;
    email?: string | null;
    address_line: string;
    city: string;
    state: string;
    pincode: string;
    notes?: string | null;
    items: Order['items'];
    total_inr: number;
    status: OrderStatus;
    payment_method: string;
    payment_status: PaymentStatus;
    courier_name?: string | null;
    tracking_number?: string | null;
    tracking_url?: string | null;
    created_at: string;
}

function rowToOrder(row: OrderRow): Order {
    return {
        id: row.id,
        orderNumber: row.order_number,
        userId: row.user_id || undefined,
        customerName: row.customer_name,
        phone: row.phone,
        email: row.email || '',
        addressLine: row.address_line || '',
        city: row.city || '',
        state: row.state || 'Kerala',
        pincode: row.pincode || '',
        notes: row.notes || '',
        items: Array.isArray(row.items) ? row.items : [],
        totalInr: Number(row.total_inr) || 0,
        status: row.status || 'Confirmed',
        paymentMethod: row.payment_method || 'WHATSAPP_ORDER',
        paymentStatus: row.payment_status || 'PENDING',
        courierName: row.courier_name || '',
        trackingNumber: row.tracking_number || '',
        trackingUrl: row.tracking_url || '',
        createdAt: row.created_at,
    };
}

async function readLocalOrders(): Promise<Order[]> {
    try {
        const raw = await fs.readFile(ORDERS_PATH, 'utf8');
        return JSON.parse(raw) as Order[];
    } catch {
        return [];
    }
}

async function tryWriteLocalOrders(orders: Order[]): Promise<void> {
    try {
        await fs.writeFile(ORDERS_PATH, JSON.stringify(orders, null, 2), 'utf8');
    } catch {
        // Read-only filesystem on Vercel serverless
    }
}

export async function readOrdersFromStore(filter?: {
    userId?: string;
    email?: string;
    all?: boolean;
}): Promise<Order[]> {
    const sb = getSupabaseAdmin();
    if (sb) {
        try {
            let query = sb
                .from('orders')
                .select('*')
                .order('created_at', { ascending: false });

            if (!filter?.all) {
                if (filter?.userId && filter?.email) {
                    query = query.or(
                        `user_id.eq.${filter.userId},email.ilike.${filter.email}`
                    );
                } else if (filter?.userId) {
                    query = query.eq('user_id', filter.userId);
                } else if (filter?.email) {
                    query = query.ilike('email', filter.email);
                } else {
                    return [];
                }
            }

            const { data, error } = await query;
            if (!error && Array.isArray(data)) {
                return (data as OrderRow[]).map(rowToOrder);
            }
        } catch {}
    }

    const local = await readLocalOrders();
    if (filter?.all) return local;
    return local.filter(
        (o) =>
            (filter?.userId && o.userId === filter.userId) ||
            (filter?.email &&
                o.email &&
                o.email.toLowerCase() === filter.email.toLowerCase())
    );
}

export async function createOrderInStore(order: Order): Promise<Order> {
    const sb = getSupabaseAdmin();
    if (sb) {
        try {
            const { error } = await sb.from('orders').insert({
                id: order.id,
                order_number: order.orderNumber,
                user_id: order.userId || null,
                customer_name: order.customerName,
                phone: order.phone,
                email: order.email || '',
                address_line: order.addressLine || '',
                city: order.city || '',
                state: order.state || 'Kerala',
                pincode: order.pincode || '',
                notes: order.notes || '',
                items: order.items,
                total_inr: order.totalInr,
                status: order.status || 'Confirmed',
                payment_method: order.paymentMethod || 'WHATSAPP_ORDER',
                payment_status: order.paymentStatus || 'PENDING',
                courier_name: order.courierName || '',
                tracking_number: order.trackingNumber || '',
                tracking_url: order.trackingUrl || '',
                created_at: order.createdAt,
            });
            if (error) {
                console.error('Supabase order insert error:', error.message);
            }
        } catch (err) {
            console.error('Supabase order insert failed:', err);
        }
    }

    const local = await readLocalOrders();
    await tryWriteLocalOrders([order, ...local]);
    return order;
}

export async function updateOrderInStore(
    id: string,
    patch: Partial<{
        status: OrderStatus;
        paymentStatus: PaymentStatus;
        courierName: string;
        trackingNumber: string;
        trackingUrl: string;
    }>
): Promise<Order[]> {
    const sb = getSupabaseAdmin();
    if (sb) {
        try {
            const dbPatch: Record<string, unknown> = {
                updated_at: new Date().toISOString(),
            };
            if (patch.status !== undefined) dbPatch.status = patch.status;
            if (patch.paymentStatus !== undefined) dbPatch.payment_status = patch.paymentStatus;
            if (patch.courierName !== undefined) dbPatch.courier_name = patch.courierName;
            if (patch.trackingNumber !== undefined) dbPatch.tracking_number = patch.trackingNumber;
            if (patch.trackingUrl !== undefined) dbPatch.tracking_url = patch.trackingUrl;

            const { error } = await sb.from('orders').update(dbPatch).eq('id', id);
            if (error) console.error('Supabase order update error:', error.message);
        } catch (err) {
            console.error('Supabase order update failed:', err);
        }
    }

    const local = await readLocalOrders();
    const updatedLocal = local.map((o) => (o.id === id ? { ...o, ...patch } : o));
    await tryWriteLocalOrders(updatedLocal);

    return readOrdersFromStore({ all: true });
}
