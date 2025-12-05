import { db } from '@/lib/firebase';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { familyId, name, email } = body;

        if (!familyId || !name || !email) {
            return NextResponse.json({ error: 'Faltan campos' }, { status: 400 });
        }

        const familyRef = db.collection('groups').doc(familyId);
        const familyDoc = await familyRef.get();

        if (!familyDoc.exists) {
            return NextResponse.json({ error: 'Grupo no encontrado' }, { status: 404 });
        }

        // Check if email already exists in family?
        // Subcollection query
        const memberCheck = await familyRef.collection('members').where('name', '==', name).get();
        if (!memberCheck.empty) {
            return NextResponse.json({ error: 'Ya existe un miembro con ese nombre en este grupo' }, { status: 409 });
        }

        await familyRef.collection('members').add({
            name,
            email,
            createdAt: new Date().toISOString(),
            match: null
        });

        return NextResponse.json({
            success: true,
            member: { name, email }
        });

    } catch (error) {
        console.error('Join family error', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
