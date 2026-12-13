import { NextRequest, NextResponse } from 'next/server';
import { readStories, writeStories } from '@/lib/catalog-store';

export const dynamic = 'force-dynamic';

export async function GET() {
    const data = await readStories();
    return NextResponse.json(data, {
        headers: { 'Cache-Control': 'no-store, max-age=0' },
    });
}

export async function PUT(request: NextRequest) {
    try {
        const body = await request.json();
        const current = await readStories();
        const updated = {
            settings: body.settings ? { ...current.settings, ...body.settings } : current.settings,
            stories: Array.isArray(body.stories) ? body.stories : current.stories,
        };
        await writeStories(updated);
        return NextResponse.json({ success: true, ...updated });
    } catch (err) {
        console.error('Stories PUT error:', err);
        return NextResponse.json(
            { success: false, error: 'Failed to save stories' },
            { status: 500 }
        );
    }
}
