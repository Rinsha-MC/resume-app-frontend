import { NextRequest, NextResponse } from 'next/server';
import { verifyRefreshToken, generateAccessToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
    const refreshToken = req.cookies.get('refreshToken')?.value;

    if (!refreshToken) {
        return NextResponse.json({ message: 'No refresh token provided' }, { status: 401 });
    }

    const payload = verifyRefreshToken(refreshToken);
    if (!payload) {
        return NextResponse.json({ message: 'Invalid or expired refresh token' }, { status: 401 });
    }

    // Generate new access token
    const newAccessToken = generateAccessToken({
        userId: (payload as any).userId,
        email: (payload as any).email,
        role: (payload as any).role
    });

    return NextResponse.json({ accessToken: newAccessToken });
}
