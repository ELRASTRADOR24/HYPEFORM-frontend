import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    try {
        const { email } = await request.json();

        if (!email || !email.includes('@')) {
            return NextResponse.json({ error: 'Invalid email' }, { status: 400 });
        }

        // Here you would typically save to a database or send to Mailchimp/Brevo
        console.log(`[Newsletter] New subscriber: ${email}`);

        return NextResponse.json({ success: true, message: 'Subscribed successfully' });
    } catch (error) {
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
