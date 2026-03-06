import { NextRequest, NextResponse } from 'next/server';
import { getApplications, getJobs, saveApplication } from '@/lib/db';
import { verifyAccessToken } from '@/lib/auth';

export async function GET(req: NextRequest) {
    try {
        const authHeader = req.headers.get('authorization');
        const token = authHeader?.split(' ')[1];

        if (!token) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        const decoded = verifyAccessToken(token) as any;
        if (!decoded || decoded.role !== 'hr') {
            return NextResponse.json({ message: 'Only HR can view applications' }, { status: 403 });
        }

        const hrId = decoded.userId;
        const allJobs = getJobs();
        const hrJobIds = allJobs.filter((j: any) => j.hrId === hrId).map((j: any) => j.id);

        const allApps = getApplications();
        const hrApps = allApps.filter((a: any) => hrJobIds.includes(a.jobId));

        return NextResponse.json({
            applications: hrApps,
            stats: {
                activeJobs: hrJobIds.length,
                totalApps: hrApps.length
            }
        });
    } catch (error) {
        console.error('Get HR apps error:', error);
        return NextResponse.json({ message: 'Error retrieving applications' }, { status: 500 });
    }
}

export async function PATCH(req: NextRequest) {
    try {
        const { id, status } = await req.json();
        const authHeader = req.headers.get('authorization');
        const token = authHeader?.split(' ')[1];

        if (!token) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

        const decoded = verifyAccessToken(token) as any;
        if (!decoded || decoded.role !== 'hr') return NextResponse.json({ message: 'Only HR can update status' }, { status: 403 });

        const apps = getApplications();
        const appIndex = apps.findIndex((a: any) => a.id === id);

        if (appIndex === -1) return NextResponse.json({ message: 'Application not found' }, { status: 404 });

        apps[appIndex].status = status;
        apps[appIndex].updatedAt = new Date().toISOString();

        // Use a simple rewrite for the file since saveApplication only appends
        const fs = require('fs');
        const path = require('path');
        const APPLICATIONS_PATH = path.join(process.cwd(), 'data', 'applications.json');
        fs.writeFileSync(APPLICATIONS_PATH, JSON.stringify(apps, null, 2));

        return NextResponse.json({ message: 'Status updated successfully' });
    } catch (error) {
        return NextResponse.json({ message: 'Update error' }, { status: 500 });
    }
}
