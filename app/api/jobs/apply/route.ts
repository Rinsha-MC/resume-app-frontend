import { NextRequest, NextResponse } from 'next/server';
import { saveApplication, getApplications, findJobById, findProfileByUserId } from '@/lib/db';
import { verifyAccessToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { jobId } = body;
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

        // Check if job exists
        const job = findJobById(jobId);
        if (!job) {
            return NextResponse.json({ message: 'Job not found' }, { status: 404 });
        }

        // Check if user has a profile
        const profile = findProfileByUserId(userId);
        if (!profile) {
            return NextResponse.json({ message: 'Please complete your profile first' }, { status: 400 });
        }

        // Check if already applied
        const apps = getApplications();
        const alreadyApplied = apps.find((a: any) => a.jobId === jobId && a.userId === userId);
        if (alreadyApplied) {
            return NextResponse.json({ message: 'Already applied' }, { status: 400 });
        }

        // Calculate initial match score
        const jobSkills = job.skills || [];
        const userSkills = profile.skills || [];
        const matched = jobSkills.filter((s: string) =>
            userSkills.some((us: string) => us.toLowerCase() === s.toLowerCase())
        );
        const matchScore = jobSkills.length > 0 ? (matched.length / jobSkills.length) * 100 : 100;

        const application = {
            id: Date.now().toString(),
            jobId,
            userId,
            userName: profile.name,
            jobTitle: job.title,
            company: job.company || 'TechCorp',
            status: 'Pending',
            matchScore,
            appliedAt: new Date().toISOString()
        };

        saveApplication(application);

        return NextResponse.json({ message: 'Applied successfully', application });
    } catch (error) {
        console.error('Apply job error:', error);
        return NextResponse.json({ message: 'Error applying for job' }, { status: 500 });
    }
}
