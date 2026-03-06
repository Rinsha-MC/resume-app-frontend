import { NextRequest, NextResponse } from 'next/server';
import { saveProfile } from '@/lib/db';
import { verifyAccessToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const authHeader = req.headers.get('authorization');
        const token = authHeader?.split(' ')[1];

        let userId = 'guest'; // Fallback

        if (token) {
            const decoded = verifyAccessToken(token) as any;
            if (decoded) {
                userId = decoded.userId;
            }
        }

        const profile = {
            ...body,
            userId,
            updatedAt: new Date().toISOString()
        };

        saveProfile(profile);

        return NextResponse.json({ message: 'Profile saved successfully' });
    } catch (error) {
        console.error('Save profile error:', error);
        return NextResponse.json({ message: 'Error saving profile' }, { status: 500 });
    }
}
