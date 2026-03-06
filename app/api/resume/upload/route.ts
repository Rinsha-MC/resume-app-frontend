import { NextRequest, NextResponse } from 'next/server';
const pdf = require('pdf-parse');
import fs from 'fs';
import path from 'path';

export async function POST(req: NextRequest) {
    try {
        const formData = await req.formData();
        const file = formData.get('file') as File;

        if (!file) {
            return NextResponse.json({ message: 'No file uploaded' }, { status: 400 });
        }

        const buffer = Buffer.from(await file.arrayBuffer());

        // Save file to server
        const filename = `${Date.now()}-${file.name.replace(/\s+/g, '-')}`;
        const filePath = path.join(process.cwd(), 'public', 'uploads', filename);
        fs.writeFileSync(filePath, buffer);

        // Extract text from PDF
        const data = await pdf(buffer);
        const text = data.text;

        // Structured data extraction (Mock LLM behavior for now)
        const structuredData = extractStructuredData(text);

        return NextResponse.json({
            message: 'Resume uploaded and parsed successfully',
            data: structuredData,
            fileUrl: `/uploads/${filename}`,
            rawText: text.substring(0, 1000)
        });

    } catch (error) {
        console.error('Upload/Parse error:', error);
        return NextResponse.json({ message: 'Error processing resume' }, { status: 500 });
    }
}

function extractStructuredData(text: string) {
    // Simple heuristic-based extraction (Mocking LLM)
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
    const email = text.match(emailRegex)?.[0] || 'Not found';

    // Mocking skills extraction
    const commonSkills = ['React', 'Next.js', 'Node.js', 'Python', 'Java', 'TypeScript', 'Tailwind', 'SQL'];
    const skills = commonSkills.filter(skill => text.toLowerCase().includes(skill.toLowerCase()));

    // Mocking name (usually at the top)
    const firstLines = text.split('\n').filter(l => l.trim().length > 0).slice(0, 3);
    const name = firstLines[0] || 'Unknown';

    return {
        name: name.trim(),
        email,
        skills: skills.length > 0 ? skills : ['General'],
        summary: 'Parsed from your resume. Use the AI Polisher to improve this.',
        experience: 'Extracted experience details would go here.'
    };
}
