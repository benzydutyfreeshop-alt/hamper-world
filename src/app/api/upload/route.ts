import { NextRequest, NextResponse } from 'next/server';
import fs from 'node:fs/promises';
import path from 'node:path';
import { getSupabaseAdmin } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

const UPLOAD_DIR = path.join(process.cwd(), 'public', 'images', 'uploads');
const STORAGE_BUCKET = 'store-media';
const ALLOWED_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp']);

async function collectImages(dir: string, urlPrefix: string, acc: string[]) {
    try {
        const entries = await fs.readdir(dir, { withFileTypes: true });
        for (const entry of entries) {
            const fullPath = path.join(dir, entry.name);
            const url = `${urlPrefix}/${entry.name}`;
            if (entry.isDirectory()) {
                await collectImages(fullPath, url, acc);
            } else if (ALLOWED_EXTS.has(path.extname(entry.name).toLowerCase())) {
                acc.push(url);
            }
        }
    } catch {
        // Ignore missing directories
    }
}

export async function GET() {
    const images: string[] = [];

    // Include Supabase Storage uploaded images if configured
    const sb = getSupabaseAdmin();
    if (sb) {
        try {
            const { data } = await sb.storage.from(STORAGE_BUCKET).list('', {
                limit: 100,
                sortBy: { column: 'created_at', order: 'desc' },
            });
            if (Array.isArray(data)) {
                for (const file of data) {
                    if (ALLOWED_EXTS.has(path.extname(file.name).toLowerCase())) {
                        const { data: pub } = sb.storage
                            .from(STORAGE_BUCKET)
                            .getPublicUrl(file.name);
                        if (pub?.publicUrl) images.push(pub.publicUrl);
                    }
                }
            }
        } catch {}
    }

    await collectImages(path.join(process.cwd(), 'public', 'images'), '/images', images);
    return NextResponse.json({
        images: Array.from(new Set(images)).filter((u) => !u.includes('/icons/')),
    });
}

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();
        const file = formData.get('file');

        if (!file || !(file instanceof File)) {
            return NextResponse.json(
                { success: false, error: 'No image file provided' },
                { status: 400 }
            );
        }

        if (file.size > 10 * 1024 * 1024) {
            return NextResponse.json(
                { success: false, error: 'Image must be smaller than 10 MB' },
                { status: 400 }
            );
        }

        const ext = path.extname(file.name).toLowerCase() || '.png';
        if (!ALLOWED_EXTS.has(ext)) {
            return NextResponse.json(
                { success: false, error: 'Only PNG, JPG, JPEG, and WEBP images are supported' },
                { status: 400 }
            );
        }

        const baseName =
            path
                .basename(file.name, ext)
                .toLowerCase()
                .replace(/[^a-z0-9-_]+/g, '-')
                .replace(/^-+|-+$/g, '')
                .slice(0, 40) || 'item';

        const filename = `${Date.now()}-${baseName}${ext}`;
        const buffer = Buffer.from(await file.arrayBuffer());

        // Try Supabase Storage first (required for Vercel serverless)
        const sb = getSupabaseAdmin();
        if (sb) {
            try {
                const { error } = await sb.storage
                    .from(STORAGE_BUCKET)
                    .upload(filename, buffer, {
                        contentType: file.type || 'image/png',
                        upsert: true,
                    });
                if (!error) {
                    const { data: pub } = sb.storage
                        .from(STORAGE_BUCKET)
                        .getPublicUrl(filename);
                    if (pub?.publicUrl) {
                        return NextResponse.json({
                            success: true,
                            url: pub.publicUrl,
                            storage: 'supabase',
                        });
                    }
                }
            } catch (err) {
                console.error('Supabase Storage upload fallback:', err);
            }
        }

        // Local disk fallback
        await fs.mkdir(UPLOAD_DIR, { recursive: true });
        await fs.writeFile(path.join(UPLOAD_DIR, filename), buffer);

        return NextResponse.json({
            success: true,
            url: `/images/uploads/${filename}`,
            storage: 'local',
        });
    } catch (err) {
        console.error('Upload error:', err);
        return NextResponse.json(
            { success: false, error: 'Failed to upload image' },
            { status: 500 }
        );
    }
}
