import { NextRequest, NextResponse } from 'next/server';
import { readWorkshop, writeWorkshop } from '@/lib/catalog-store';

export const dynamic = 'force-dynamic';

export async function GET() {
    const data = await readWorkshop();
    return NextResponse.json(data, {
        headers: { 'Cache-Control': 'no-store, max-age=0' },
    });
}

export async function PUT(request: NextRequest) {
    try {
        const body = await request.json();
        const current = await readWorkshop();
        const updated = {
            boxes: Array.isArray(body.boxes) ? body.boxes : current.boxes,
            fillers: Array.isArray(body.fillers) ? body.fillers : current.fillers,
        };
        await writeWorkshop(updated);
        return NextResponse.json({ success: true, ...updated });
    } catch (err) {
        console.error('Workshop PUT error:', err);
        return NextResponse.json(
            { success: false, error: 'Failed to save workshop items' },
            { status: 500 }
        );
    }
}
