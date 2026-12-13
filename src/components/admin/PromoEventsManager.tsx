"use client";

import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Save, X, Eye, Calendar } from 'lucide-react';

export interface PromoEvent {
    id: string;
    name: string;
    isActive: boolean;
    startDate: string;
    endDate: string;
    theme: {
        primaryColor: string;
        accentColor: string;
        bannerBg?: string;
    };
    banner: {
        text: string;
        link?: string;
        dismissible?: boolean;
    };
    discountPercent: number;
    heroOverride?: {
        headline?: string;
        tagline?: string;
    };
}

export interface PromoEventConfig {
    events: PromoEvent[];
    defaultTheme: {
        primaryColor: string;
        accentColor: string;
    };
}

export function PromoEventsManager() {
    const [eventConfig, setEventConfig] = useState<PromoEventConfig | null>(null);
    const [loading, setLoading] = useState(true);
    const [editingEvent, setEditingEvent] = useState<PromoEvent | null>(null);
    const [isCreating, setIsCreating] = useState(false);
    const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

    useEffect(() => {
        fetch('/api/events')
            .then((r) => r.json())
            .then((data) => setEventConfig(data))
            .catch(() => console.error('Failed to load events'))
            .finally(() => setLoading(false));
    }, []);

    const saveEvents = async (updatedConfig: PromoEventConfig) => {
        setSaveStatus('saving');
        try {
            const response = await fetch('/api/events', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedConfig),
            });
            const result = await response.json();
            if (!response.ok || !result.success) {
                setSaveStatus('error');
                return;
            }
            setEventConfig(updatedConfig);
            setSaveStatus('saved');
            setTimeout(() => setSaveStatus('idle'), 2000);
        } catch {
            setSaveStatus('error');
        }
    };

    const toggleEventActive = async (eventId: string) => {
        if (!eventConfig) return;
        const updated = {
            ...eventConfig,
            events: eventConfig.events.map((e) =>
                e.id === eventId ? { ...e, isActive: !e.isActive } : e
            ),
        };
        await saveEvents(updated);
    };

    const deleteEvent = async (eventId: string) => {
        if (!eventConfig) return;
        if (!confirm('Are you sure you want to delete this event?')) return;
        const updated = {
            ...eventConfig,
            events: eventConfig.events.filter((e) => e.id !== eventId),
        };
        await saveEvents(updated);
    };

    const createNewEvent = (): PromoEvent => ({
        id: `event-${Date.now()}`,
        name: 'New Event',
        isActive: false,
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        theme: {
            primaryColor: '#8A6619',
            accentColor: '#C59B27',
            bannerBg: 'linear-gradient(135deg, #8A6619 0%, #C59B27 100%)',
        },
        banner: {
            text: 'Special Event - Limited Time Offer',
            link: '/collection/all',
            dismissible: true,
        },
        discountPercent: 10,
        heroOverride: { headline: '', tagline: '' },
    });

    const saveEvent = async (event: PromoEvent) => {
        if (!eventConfig) return;
        const exists = eventConfig.events.some((e) => e.id === event.id);
        const updated: PromoEventConfig = {
            ...eventConfig,
            events: exists
                ? eventConfig.events.map((e) => (e.id === event.id ? event : e))
                : [...eventConfig.events, event],
        };
        await saveEvents(updated);
        setEditingEvent(null);
        setIsCreating(false);
    };

    if (loading) {
        return <div className="py-12 text-center text-xs text-neutral-500">Loading promo events...</div>;
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <h2 className="font-serif text-lg font-semibold text-neutral-900">
                        Seasonal Promo Events
                    </h2>
                    <p className="text-xs text-neutral-500">
                        Schedule promotional banners and seasonal discounts.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    {saveStatus === 'saving' && <span className="text-xs text-neutral-500">Saving...</span>}
                    {saveStatus === 'saved' && <span className="text-xs text-emerald-700 font-medium">Saved</span>}
                    <button
                        type="button"
                        onClick={() => {
                            setEditingEvent(createNewEvent());
                            setIsCreating(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brand-accent text-white text-xs font-semibold hover:bg-brand-primary transition-colors"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        Create Event
                    </button>
                </div>
            </div>

            {eventConfig?.events.length === 0 ? (
                <div className="rounded-2xl border border-brand-border bg-brand-soft/30 p-10 text-center text-xs text-neutral-500">
                    No promo events yet.
                </div>
            ) : (
                <div className="space-y-3">
                    {eventConfig?.events.map((event) => {
                        const now = new Date();
                        const start = new Date(event.startDate);
                        const end = new Date(event.endDate);
                        end.setHours(23, 59, 59, 999);
                        const isLive = event.isActive && now >= start && now <= end;

                        return (
                            <div
                                key={event.id}
                                className={`rounded-2xl border p-4 sm:p-5 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                                    isLive ? 'border-brand-accent bg-brand-soft/30' : 'border-brand-border'
                                }`}
                            >
                                <div className="space-y-1.5">
                                    <div className="flex items-center gap-2.5 flex-wrap">
                                        <h3 className="font-serif text-base font-semibold text-neutral-900">
                                            {event.name}
                                        </h3>
                                        {isLive ? (
                                            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                                Live Now
                                            </span>
                                        ) : event.isActive ? (
                                            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-brand-soft text-brand-primary border border-brand-border">
                                                Scheduled
                                            </span>
                                        ) : (
                                            <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-neutral-100 text-neutral-500">
                                                Inactive
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-3 text-xs text-neutral-500">
                                        <span className="inline-flex items-center gap-1">
                                            <Calendar className="w-3.5 h-3.5" />
                                            {event.startDate} → {event.endDate}
                                        </span>
                                        {event.discountPercent > 0 && (
                                            <span className="font-semibold text-brand-primary">
                                                {event.discountPercent}% off
                                            </span>
                                        )}
                                    </div>
                                    <div className="text-xs text-neutral-600">{event.banner.text}</div>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => toggleEventActive(event.id)}
                                        className={`p-2 rounded-xl border text-xs transition-colors ${
                                            event.isActive
                                                ? 'bg-brand-soft border-brand-accent text-brand-primary'
                                                : 'bg-white border-neutral-200 text-neutral-500'
                                        }`}
                                        title={event.isActive ? 'Deactivate' : 'Activate'}
                                    >
                                        <Eye className="w-4 h-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setEditingEvent(event);
                                            setIsCreating(false);
                                        }}
                                        className="p-2 rounded-xl bg-brand-soft border border-brand-border text-brand-primary hover:border-brand-accent"
                                        title="Edit"
                                    >
                                        <Pencil className="w-4 h-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => deleteEvent(event.id)}
                                        className="p-2 rounded-xl border border-neutral-200 text-neutral-400 hover:text-red-500 hover:border-red-200"
                                        title="Delete"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {editingEvent && (
                <EventModal
                    event={editingEvent}
                    isNew={isCreating}
                    onSave={saveEvent}
                    onCancel={() => {
                        setEditingEvent(null);
                        setIsCreating(false);
                    }}
                />
            )}
        </div>
    );
}

function EventModal({
    event,
    isNew,
    onSave,
    onCancel,
}: {
    event: PromoEvent;
    isNew: boolean;
    onSave: (event: PromoEvent) => Promise<void>;
    onCancel: () => void;
}) {
    const [formData, setFormData] = useState<PromoEvent>(event);

    return (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="bg-white rounded-t-3xl sm:rounded-2xl border border-brand-border shadow-2xl w-full sm:max-w-lg max-h-[90vh] overflow-y-auto">
                <div className="p-5 border-b border-brand-border flex items-center justify-between sticky top-0 bg-white">
                    <h3 className="font-serif text-lg font-semibold text-neutral-900">
                        {isNew ? 'Create Event' : `Edit ${event.name}`}
                    </h3>
                    <button
                        type="button"
                        onClick={onCancel}
                        className="p-2 rounded-full bg-neutral-100 text-neutral-600"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <div className="p-5 space-y-4 text-xs sm:text-sm">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-neutral-600 mb-1">
                                Event Name
                            </label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="w-full px-3 py-2 rounded-xl border border-neutral-200"
                            />
                        </div>
                        <div className="flex items-end pb-2">
                            <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-neutral-700">
                                <input
                                    type="checkbox"
                                    checked={formData.isActive}
                                    onChange={(e) =>
                                        setFormData({ ...formData, isActive: e.target.checked })
                                    }
                                    className="w-4 h-4 accent-brand-accent"
                                />
                                Event Active
                            </label>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-neutral-600 mb-1">
                                Start Date
                            </label>
                            <input
                                type="date"
                                value={formData.startDate}
                                onChange={(e) =>
                                    setFormData({ ...formData, startDate: e.target.value })
                                }
                                className="w-full px-3 py-2 rounded-xl border border-neutral-200"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-neutral-600 mb-1">
                                End Date
                            </label>
                            <input
                                type="date"
                                value={formData.endDate}
                                onChange={(e) =>
                                    setFormData({ ...formData, endDate: e.target.value })
                                }
                                className="w-full px-3 py-2 rounded-xl border border-neutral-200"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-neutral-600 mb-1">
                            Discount (%)
                        </label>
                        <input
                            type="number"
                            min={0}
                            max={90}
                            value={formData.discountPercent}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    discountPercent: Number(e.target.value) || 0,
                                })
                            }
                            className="w-32 px-3 py-2 rounded-xl border border-neutral-200"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-neutral-600 mb-1">
                            Banner Text
                        </label>
                        <input
                            type="text"
                            value={formData.banner.text}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    banner: { ...formData.banner, text: e.target.value },
                                })
                            }
                            className="w-full px-3 py-2 rounded-xl border border-neutral-200"
                        />
                    </div>

                    <div className="pt-3 border-t border-neutral-100 flex gap-3">
                        <button
                            type="button"
                            onClick={onCancel}
                            className="flex-1 py-2.5 rounded-full border border-neutral-200 text-xs font-semibold text-neutral-600"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={() => onSave(formData)}
                            className="flex-1 py-2.5 rounded-full bg-brand-accent text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                        >
                            <Save className="w-3.5 h-3.5" />
                            Save Event
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
