import { NextRequest, NextResponse } from 'next/server';
import { saveUser, findUserByEmail } from '@/lib/db';

export async function POST(req: NextRequest) {
    try {
        const { name, email, password, role } = await req.json();

        // Basic validation
        if (!name || !email || !password || !role) {
            return NextResponse.json(
                { message: 'Missing required fields' },
                { status: 400 }
            );
        }

        // Check if user already exists
        const existingUser = findUserByEmail(email);
        if (existingUser) {
            return NextResponse.json(
                { message: 'User already exists' },
                { status: 409 }
            );
        }

        // Save user (In a real app, you'd hash the password)
        const newUser = {
            id: Date.now().toString(),
            name,
            email,
            password, // Password hashing should be added for production
            role,
            createdAt: new Date().toISOString()
        };

        saveUser(newUser);

        return NextResponse.json(
            { message: 'User registered successfully', userId: newUser.id },
            { status: 201 }
        );

    } catch (error) {
        console.error('Registration error:', error);
        return NextResponse.json(
            { message: 'Internal server error' },
            { status: 500 }
        );
    }
}
