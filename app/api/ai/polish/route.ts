import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
    try {
        const { text } = await req.json();

        if (!text) {
            return NextResponse.json({ message: 'No text provided' }, { status: 400 });
        }

        // Mocking AI polishing logic
        // In reality, you'd send this to OpenAI:
        // "Rewrite this 'About Me' section into professional HR-speak: [text]"

        const polishedText = await simulateAIPolish(text);

        return NextResponse.json({ polishedText });

    } catch (error) {
        return NextResponse.json({ message: 'Error polishing text' }, { status: 500 });
    }
}

async function simulateAIPolish(text: string) {
    // A simple simulation of what an HR-focused LLM might produce
    const prefix = "Results-driven professional with a proven track record of ";
    const suffix = ". Adept at leveraging technical expertise to drive organizational success and deliver high-impact solutions in fast-paced environments.";

    // Just a fun mock
    return `${prefix}${text.toLowerCase()}${suffix}`;
}
