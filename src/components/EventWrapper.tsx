"use client";

import { ReactNode, useState, useEffect, useCallback } from 'react';
import { EventProvider, EventConfig } from '@/context/EventContext';
import { PromoBanner } from '@/components/PromoBanner';

const defaultConfig: EventConfig = {
    events: [],
    defaultTheme: {
        primaryColor: '#8A6619',
        accentColor: '#C59B27',
    },
};

export function EventWrapper({ children }: { children: ReactNode }) {
    const [eventConfig, setEventConfig] = useState<EventConfig>(defaultConfig);

    const refreshEvents = useCallback(async () => {
        try {
            const res = await fetch('/api/events', { cache: 'no-store' });
            if (!res.ok) return;
            const data = await res.json();
            if (data && Array.isArray(data.events)) {
                setEventConfig(data);
            }
        } catch (err) {
            console.error('Failed to load events:', err);
        }
    }, []);

    useEffect(() => {
        refreshEvents();
    }, [refreshEvents]);

    return (
        <EventProvider eventConfig={eventConfig} refreshEvents={refreshEvents}>
            <PromoBanner />
            {children}
        </EventProvider>
    );
}
