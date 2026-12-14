export type OrderStatus = 'Confirmed' | 'Packed' | 'Dispatched' | 'Delivered';
export type PaymentStatus = 'PENDING' | 'PAID';

export interface UserProfile {
    id: string;
    email: string;
    fullName: string;
    phone: string;
    addressLine: string;
    city: string;
    state: string;
    pincode: string;
    role: 'customer' | 'admin';
    mustChangePassword: boolean;
}

export interface OrderItem {
    productId: string;
    name: string;
    category: string;
    size: string;
    quantity: number;
    unitPrice: number;
    itemType?: 'shop' | 'rental';
}

export interface Order {
    id: string;
    orderNumber: string;
    userId?: string;
    customerName: string;
    phone: string;
    email?: string;
    addressLine: string;
    city: string;
    state: string;
    pincode: string;
    notes?: string;
    items: OrderItem[];
    totalInr: number;
    status: OrderStatus;
    paymentMethod: string;
    paymentStatus: PaymentStatus;
    courierName?: string;
    trackingNumber?: string;
    trackingUrl?: string;
    createdAt: string;
}

export const DEFAULT_CUSTOMER_PASSWORD = 'WELCOMEHAMPER';
export const STORE_ADMIN_EMAIL = 'benzydutyfreeshop@gmail.com';

export const COURIER_SERVICES = [
    'DTDC',
    'Delhivery',
    'BlueDart',
    'India Post',
    'Xpressbees',
    'Local Delivery',
    'Other',
] as const;

export function buildCourierTrackingUrl(
    courierName?: string,
    trackingNumber?: string,
    explicitUrl?: string
): string | undefined {
    const manual = explicitUrl?.trim();
    if (manual) {
        return /^https?:\/\//i.test(manual) ? manual : `https://${manual}`;
    }
    const code = trackingNumber?.trim();
    if (!code) return undefined;

    const partner = (courierName || '').trim().toLowerCase();
    const encoded = encodeURIComponent(code);

    if (partner.includes('delhivery')) return `https://www.delhivery.com/track/package/${encoded}`;
    if (partner.includes('bluedart')) return `https://www.bluedart.com/tracking?trackFor=0&trackNo=${encoded}`;
    if (partner.includes('dtdc')) return `https://www.dtdc.in/tracking/shipment-tracking.asp?strCnno=${encoded}`;
    if (partner.includes('xpressbees')) return `https://www.xpressbees.com/shipment/tracking?awbNo=${encoded}`;
    if (partner.includes('india post')) return `https://www.indiapost.gov.in/_layouts/15/dop.portal.tracking/trackconsignment.aspx`;
    return `https://www.google.com/search?q=${encodeURIComponent(`${courierName || 'track package'} ${code}`)}`;
}
