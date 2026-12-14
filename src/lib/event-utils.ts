export interface EventTheme {
    primaryColor: string;
    accentColor: string;
    lightBg?: string;
    bannerBg?: string;
}

export interface EventBanner {
    text: string;
    link?: string;
    dismissible?: boolean;
}

export interface EventHeroOverride {
    headline?: string;
    tagline?: string;
    image?: string;
}

export interface PromoEventItem {
    id: string;
    name: string;
    isActive: boolean;
    startDate: string;
    endDate: string;
    theme: EventTheme;
    banner: EventBanner;
    discountPercent: number;
    heroOverride?: EventHeroOverride;
    featuredProducts?: string[];
}

export interface EventConfig {
    events: PromoEventItem[];
    defaultTheme: {
        primaryColor: string;
        accentColor: string;
    };
}

export type EventPhase = 'live' | 'coming_soon' | 'ended' | 'draft';

export function parseEventStart(dateStr: string): Date {
    const [y, m, d] = (dateStr || '').split('-').map(Number);
    if (!y || !m || !d) return new Date(dateStr);
    return new Date(y, m - 1, d, 0, 0, 0, 0);
}

export function parseEventEnd(dateStr: string): Date {
    const [y, m, d] = (dateStr || '').split('-').map(Number);
    if (!y || !m || !d) {
        const dt = new Date(dateStr);
        dt.setHours(23, 59, 59, 999);
        return dt;
    }
    return new Date(y, m - 1, d, 23, 59, 59, 999);
}

export function getEventPhase(event: PromoEventItem, now: Date = new Date()): EventPhase {
    if (!event.isActive) return 'draft';

    const start = parseEventStart(event.startDate);
    const end = parseEventEnd(event.endDate);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
        return 'live';
    }
    if (now < start) return 'coming_soon';
    if (now > end) return 'ended';
    return 'live';
}

export interface CountdownParts {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    totalMs: number;
}

export function getCountdownParts(targetDate: Date, now: Date = new Date()): CountdownParts {
    const diff = Math.max(0, targetDate.getTime() - now.getTime());
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);
    return { days, hours, minutes, seconds, totalMs: diff };
}

export function slugifyEventId(name: string): string {
    const base = name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
    return base || `event-${Date.now()}`;
}

export const EVENT_THEME_PRESETS = [
    {
        id: 'warm-gold',
        label: 'Warm Gold',
        primaryColor: '#8A6619',
        accentColor: '#C59B27',
        lightBg: '#FAF6EC',
        bannerBg: 'linear-gradient(135deg, #8A6619 0%, #C59B27 100%)',
    },
    {
        id: 'valentine-rose',
        label: 'Valentine Rose',
        primaryColor: '#be185d',
        accentColor: '#ec4899',
        lightBg: '#FFF5F8',
        bannerBg: 'linear-gradient(135deg, #be185d 0%, #ec4899 100%)',
    },
    {
        id: 'ramadan-violet',
        label: 'Festive Violet Gold',
        primaryColor: '#4c1d95',
        accentColor: '#d4af37',
        lightBg: '#f5f3ff',
        bannerBg: 'linear-gradient(135deg, #4c1d95 0%, #7c3aed 100%)',
    },
    {
        id: 'emerald-eid',
        label: 'Royal Emerald',
        primaryColor: '#065f46',
        accentColor: '#d97706',
        lightBg: '#ecfdf5',
        bannerBg: 'linear-gradient(135deg, #065f46 0%, #10b981 100%)',
    },
] as const;
