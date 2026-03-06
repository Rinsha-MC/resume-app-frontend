import { NextRequest, NextResponse } from 'next/server';
import { getApplications } from '@/lib/db';
import { verifyAccessToken } from '@/lib/auth';

export async function GET(req: NextRequest) {
    try {
        const authHeader = req.headers.get('authorization');
        const token = authHeader?.split(' ')[1];

        if (!token) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        const decoded = verifyAccessToken(token) as any;
        if (!decoded) {
            return NextResponse.json({ message: 'Invalid token' }, { status: 401 });
        }

        const userId = decoded.userId;
        const allApps = getApplications();
        const userApps = allApps.filter((a: any) => a.userId === userId);

        return NextResponse.json({ applications: userApps });
    } catch (error) {
        console.error('Get user apps error:', error);
        return NextResponse.json({ message: 'Error retrieving your applications' }, { status: 500 });
    }
}
