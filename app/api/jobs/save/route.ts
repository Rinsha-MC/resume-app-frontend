import { NextRequest, NextResponse } from 'next/server';
import { saveJob } from '@/lib/db';
import { verifyAccessToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const authHeader = req.headers.get('authorization');
        const token = authHeader?.split(' ')[1];

        if (!token) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        const decoded = verifyAccessToken(token) as any;
        if (!decoded || decoded.role !== 'hr') {
            return NextResponse.json({ message: 'Only HR users can post jobs' }, { status: 403 });
        }

        const job = {
            ...body,
            id: body.id || Date.now().toString(),
            hrId: decoded.userId,
            createdAt: body.createdAt || new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        // Ensure skills is an array
        if (typeof job.skills === 'string') {
            job.skills = job.skills.split(',').map((s: string) => s.trim()).filter((s: string) => s.length > 0);
        }

        saveJob(job);

        return NextResponse.json({ message: 'Job saved successfully', jobId: job.id });
    } catch (error) {
        console.error('Save job error:', error);
        return NextResponse.json({ message: 'Error saving job' }, { status: 500 });
    }
}
