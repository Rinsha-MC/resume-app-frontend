import { NextRequest, NextResponse } from 'next/server';
import { getJobs } from '@/lib/db';

export async function GET(req: NextRequest) {
    try {
        const jobs = getJobs();
        return NextResponse.json({ jobs });
    } catch (error) {
        console.error('Get jobs error:', error);
        return NextResponse.json({ message: 'Error retrieving jobs' }, { status: 500 });
    }
}
