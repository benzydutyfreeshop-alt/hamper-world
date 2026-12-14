"use client";

import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import {
    EventTheme,
    EventBanner,
    EventHeroOverride,
    PromoEventItem,
    EventConfig,
    getEventPhase,
} from '@/lib/event-utils';

export type { EventTheme, EventBanner, EventHeroOverride, EventConfig };
export type Event = PromoEventItem;

interface EventContextType {
    currentEvent: Event | null;
    allEvents: Event[];
    liveEvents: Event[];
    upcomingEvents: Event[];
    pastEvents: Event[];
    theme: EventTheme;
    discountPercent: number;
    isEventActive: boolean;
    bannerDismissed: boolean;
    dismissBanner: () => void;
    getDiscountedPrice: (originalPrice: number) => number;
    refreshEvents: () => Promise<void>;
}

const EventContext = createContext<EventContextType | undefined>(undefined);

export function EventProvider({
    children,
    eventConfig,
    refreshEvents,
}: {
    children: ReactNode;
    eventConfig: EventConfig;
    refreshEvents?: () => Promise<void>;
}) {
    const [bannerDismissed, setBannerDismissed] = useState(false);

    const { liveEvents, upcomingEvents, pastEvents, currentEvent } = useMemo(() => {
        const now = new Date();
        const live: Event[] = [];
        const upcoming: Event[] = [];
        const past: Event[] = [];

        for (const ev of eventConfig.events || []) {
            const phase = getEventPhase(ev, now);
            if (phase === 'live') live.push(ev);
            else if (phase === 'coming_soon') upcoming.push(ev);
            else if (phase === 'ended') past.push(ev);
        }

        upcoming.sort((a, b) => a.startDate.localeCompare(b.startDate));
        return {
            liveEvents: live,
            upcomingEvents: upcoming,
            pastEvents: past,
            currentEvent: live[0] || null,
        };
    }, [eventConfig.events]);

    useEffect(() => {
        if (currentEvent) {
            const dismissedKey = `banner_dismissed_${currentEvent.id}`;
            const wasDismissed = localStorage.getItem(dismissedKey) === 'true';
            setBannerDismissed(wasDismissed);
        } else {
            setBannerDismissed(false);
        }
    }, [currentEvent]);

    // Apply default Warm Gold theme (or active event theme)
    useEffect(() => {
        if (currentEvent) {
            document.documentElement.style.setProperty('--brand-primary', currentEvent.theme.primaryColor);
            document.documentElement.style.setProperty('--brand-accent', currentEvent.theme.accentColor);
            document.documentElement.style.setProperty('--brand-light', '#FFFFFF');
            document.documentElement.style.setProperty('--brand-dark', currentEvent.theme.primaryColor);

            if (currentEvent.theme.bannerBg) {
                document.documentElement.style.setProperty('--banner-bg', currentEvent.theme.bannerBg);
            }
        } else {
            document.documentElement.style.setProperty('--brand-primary', '#8A6619');
            document.documentElement.style.setProperty('--brand-accent', '#C59B27');
            document.documentElement.style.setProperty('--brand-light', '#FFFFFF');
            document.documentElement.style.setProperty('--brand-dark', '#1C1917');
            document.documentElement.style.setProperty('--brand-soft', '#FAF6EC');
            document.documentElement.style.setProperty('--brand-border', '#EADEC2');
        }
    }, [currentEvent]);

    const dismissBanner = () => {
        if (currentEvent) {
            localStorage.setItem(`banner_dismissed_${currentEvent.id}`, 'true');
            setBannerDismissed(true);
        }
    };

    const getDiscountedPrice = (originalPrice: number): number => {
        if (!currentEvent || currentEvent.discountPercent <= 0) {
            return originalPrice;
        }
        return originalPrice * (1 - currentEvent.discountPercent / 100);
    };

    const value: EventContextType = {
        currentEvent,
        allEvents: eventConfig.events || [],
        liveEvents,
        upcomingEvents,
        pastEvents,
        theme: currentEvent?.theme || (eventConfig.defaultTheme as EventTheme),
        discountPercent: currentEvent?.discountPercent || 0,
        isEventActive: !!currentEvent,
        bannerDismissed,
        dismissBanner,
        getDiscountedPrice,
        refreshEvents: refreshEvents || (async () => {}),
    };

    return (
        <EventContext.Provider value={value}>
            {children}
        </EventContext.Provider>
    );
}

export function useEvent() {
    const context = useContext(EventContext);
    if (context === undefined) {
        throw new Error('useEvent must be used within an EventProvider');
    }
    return context;
}

export function useEventSafe() {
    const context = useContext(EventContext);

    if (context === undefined) {
        return {
            currentEvent: null,
            allEvents: [] as Event[],
            liveEvents: [] as Event[],
            upcomingEvents: [] as Event[],
            pastEvents: [] as Event[],
            theme: { primaryColor: '#8A6619', accentColor: '#C59B27' },
            discountPercent: 0,
            isEventActive: false,
            bannerDismissed: false,
            dismissBanner: () => {},
            getDiscountedPrice: (price: number) => price,
            refreshEvents: async () => {},
        };
    }
    return context;
}
