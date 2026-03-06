import { NextRequest, NextResponse } from 'next/server';
import { OAuth2Client } from 'google-auth-library';
import { findUserByEmail, saveUser } from '@/lib/db';
import { generateAccessToken, generateRefreshToken } from '@/lib/auth';

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export async function POST(req: NextRequest) {
    try {
        const { idToken, role } = await req.json();

        if (!idToken) {
            return NextResponse.json({ message: 'Missing ID token' }, { status: 400 });
        }

        // Verify the token with Google
        // Note: For this to work, process.env.GOOGLE_CLIENT_ID must be set.
        // If it's not set, we'll provide a mock behavior for development.
        let payload;

        if (process.env.GOOGLE_CLIENT_ID) {
            const ticket = await client.verifyIdToken({
                idToken,
                audience: process.env.GOOGLE_CLIENT_ID,
            });
            payload = ticket.getPayload();
        } else {
            // MOCK BEHAVIOR FOR DEVELOPMENT IF NO CLIENT ID
            console.warn('GOOGLE_CLIENT_ID not set. Using mock payload.');
            payload = {
                email: 'google-user@example.com',
                name: 'Google User',
                picture: '',
                sub: 'google-mock-id-' + Date.now()
            };
        }

        if (!payload || !payload.email) {
            return NextResponse.json({ message: 'Invalid token payload' }, { status: 400 });
        }

        const email = payload.email;
        const name = payload.name || 'Google User';

        // Check if user exists
        let user = findUserByEmail(email);

        if (!user) {
            // Create new user if they don't exist
            user = {
                id: payload.sub || Date.now().toString(),
                name: name,
                email: email,
                password: '', // No password for Google users
                role: role || 'candidate',
                authProvider: 'google',
                createdAt: new Date().toISOString()
            };
            saveUser(user);
        }

        // Generate tokens
        const tokenPayload = { userId: user.id, email: user.email, role: user.role };
        const accessToken = generateAccessToken(tokenPayload);
        const refreshToken = generateRefreshToken(tokenPayload);

        const response = NextResponse.json({
            message: 'Login successful',
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            },
            accessToken
        });

        // Set Refresh Token in HTTP-only cookie
        response.cookies.set('refreshToken', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            path: '/',
            maxAge: 7 * 24 * 60 * 60 // 7 days
        });

        return response;

    } catch (error: any) {
        console.error('Google auth error:', error);
        return NextResponse.json(
            { message: 'Internal server error', error: error.message },
            { status: 500 }
        );
    }
}
