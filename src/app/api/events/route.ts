import { NextRequest, NextResponse } from 'next/server';
import fs from 'node:fs/promises';
import path from 'node:path';
import { getSupabaseAdmin } from '@/lib/supabase';
import eventsData from '@/data/events.json';

const EVENTS_PATH = path.join(process.cwd(), 'src', 'data', 'events.json');

async function readLocalEvents() {
    try {
        const raw = await fs.readFile(EVENTS_PATH, 'utf8');
        return JSON.parse(raw);
    } catch {
        return eventsData;
    }
}

async function tryWriteLocalEvents(data: unknown) {
    try {
        await fs.writeFile(EVENTS_PATH, JSON.stringify(data, null, 2), 'utf8');
    } catch {
        // Read-only on Vercel serverless
    }
}

// Database row type
interface EventRow {
    id: string;
    name: string;
    is_active: boolean;
    start_date: string;
    end_date: string;
    primary_color: string;
    accent_color: string;
    light_bg: string;
    banner_bg: string;
    banner_text: string;
    banner_link: string;
    banner_dismissible: boolean;
    discount_percent: number;
    hero_headline: string;
    hero_tagline: string;
    hero_image: string;
    featured_products: string[];
}

// Transform database row to frontend format
function rowToEvent(row: EventRow) {
    return {
        id: row.id,
        name: row.name,
        isActive: row.is_active,
        startDate: row.start_date,
        endDate: row.end_date,
        theme: {
            primaryColor: row.primary_color,
            accentColor: row.accent_color,
            lightBg: row.light_bg,
            bannerBg: row.banner_bg,
        },
        banner: {
            text: row.banner_text,
            link: row.banner_link,
            dismissible: row.banner_dismissible,
        },
        discountPercent: row.discount_percent,
        heroOverride: {
            headline: row.hero_headline,
            tagline: row.hero_tagline,
            image: row.hero_image,
        },
        featuredProducts: row.featured_products || [],
    };
}

// Transform frontend format to database row
function eventToRow(event: any): Partial<EventRow> {
    return {
        id: event.id,
        name: event.name,
        is_active: event.isActive,
        start_date: event.startDate,
        end_date: event.endDate,
        primary_color: event.theme?.primaryColor,
        accent_color: event.theme?.accentColor,
        light_bg: event.theme?.lightBg,
        banner_bg: event.theme?.bannerBg,
        banner_text: event.banner?.text,
        banner_link: event.banner?.link,
        banner_dismissible: event.banner?.dismissible ?? true,
        discount_percent: event.discountPercent || 0,
        hero_headline: event.heroOverride?.headline,
        hero_tagline: event.heroOverride?.tagline,
        hero_image: event.heroOverride?.image,
        featured_products: event.featuredProducts || [],
    };
}

// GET - Read events from Supabase (fallback to local JSON)
export async function GET() {
    const sb = getSupabaseAdmin();
    if (sb) {
        try {
            const { data, error } = await sb
                .from('events')
                .select('*')
                .order('created_at', { ascending: true });

            if (!error && data && data.length > 0) {
                const events = data.map(rowToEvent);
                return NextResponse.json(
                    {
                        events,
                        defaultTheme: {
                            primaryColor: '#8A6619',
                            accentColor: '#C59B27',
                        },
                    },
                    { headers: { 'Cache-Control': 'no-store, max-age=0' } }
                );
            }
        } catch {}
    }

    return NextResponse.json(await readLocalEvents(), {
        headers: { 'Cache-Control': 'no-store, max-age=0' },
    });
}

// PUT - Update events in Supabase (fallback to local JSON)
export async function PUT(request: NextRequest) {
    try {
        const updatedConfig = await request.json();
        const events = updatedConfig.events || [];
        const sb = getSupabaseAdmin();
        let savedToSupabase = false;

        if (sb) {
            try {
                let hadError = false;
                for (const event of events) {
                    const row = eventToRow(event);
                    const { error } = await sb
                        .from('events')
                        .upsert(row, { onConflict: 'id' });
                    if (error) {
                        hadError = true;
                        break;
                    }
                }
                savedToSupabase = !hadError;
            } catch {}
        }

        await tryWriteLocalEvents(updatedConfig);

        return NextResponse.json({
            success: true,
            message: savedToSupabase ? 'Events updated in Supabase' : 'Events updated locally',
        });
    } catch (error) {
        console.error('Error updating events:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to update events' },
            { status: 500 }
        );
    }
}

// POST - Create new event
export async function POST(request: NextRequest) {
    try {
        const newEvent = await request.json();
        const sb = getSupabaseAdmin();
        if (sb) {
            try {
                await sb.from('events').insert(eventToRow(newEvent));
            } catch {}
        }
        const local = await readLocalEvents();
        await tryWriteLocalEvents({
            ...local,
            events: [...(local.events || []), newEvent],
        });

        return NextResponse.json({
            success: true,
            message: 'Event created successfully',
        });
    } catch (error) {
        console.error('Error creating event:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to create event' },
            { status: 500 }
        );
    }
}

// DELETE - Delete event
export async function DELETE(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const eventId = searchParams.get('id');

        if (!eventId) {
            return NextResponse.json(
                { success: false, error: 'Event ID required' },
                { status: 400 }
            );
        }

        const sb = getSupabaseAdmin();
        if (sb) {
            try {
                await sb.from('events').delete().eq('id', eventId);
            } catch {}
        }
        const local = await readLocalEvents();
        await tryWriteLocalEvents({
            ...local,
            events: (local.events || []).filter((e: any) => e.id !== eventId),
        });

        return NextResponse.json({
            success: true,
            message: 'Event deleted successfully',
        });
    } catch (error) {
        console.error('Error deleting event:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to delete event' },
            { status: 500 }
        );
    }
}
