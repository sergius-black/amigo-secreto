import { db } from '@/lib/firebase';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
    try {
        const { code } = await req.json();

        if (!code || code.length !== 6) {
            return NextResponse.json({ error: 'Invalid code format' }, { status: 400 });
        }

        const snapshot = await db.collection('groups')
            .where('invitationCode', '==', code)
            .get();

        return NextResponse.json({ available: snapshot.empty });
    } catch (error) {
        console.error('Check code error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
