import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const submitted = typeof body.pin === 'string' ? body.pin : '';
        const expected = process.env.ADMIN_PIN || 'Benzy@12';

        if (submitted === expected) {
            return NextResponse.json({ success: true });
        }

        return NextResponse.json(
            { success: false, error: 'Incorrect PIN' },
            { status: 401 }
        );
    } catch {
        return NextResponse.json(
            { success: false, error: 'Invalid request' },
            { status: 400 }
        );
    }
}
