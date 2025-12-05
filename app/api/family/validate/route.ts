import { db, storage } from '@/lib/firebase';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
    try {
        const { code } = await req.json();

        if (!code) {
            return NextResponse.json({ error: 'Code required' }, { status: 400 });
        }

        const snapshot = await db.collection('groups')
            .where('invitationCode', '==', code)
            .limit(1)
            .get();

        if (snapshot.empty) {
            return NextResponse.json({ error: 'Invalid code' }, { status: 404 });
        }

        const familyDoc = snapshot.docs[0];
        const familyData = familyDoc.data();

        // Get members
        const membersSnapshot = await familyDoc.ref.collection('members').get();
        const members = membersSnapshot.docs.map(doc => ({
            name: doc.data().name
        }));

        // If storage is available and URL is present, ensure it's still accessible or just pass it
        // The URL stored in DB should be the public URL.

        // BUT since we stored the encrypted content, the public URL will serve the encrypted content.
        // However, if the publicUrl() call in Create failed, or if we want to manually construct it:
        // With firebase-admin, file.publicUrl() gives a signed URL or public URL depending on config.
        // If we used makePublic(), it should be accessible.

        // If backgroundUrl is missing but we expect one, we could try to fetch from storage.
        // But for now rely on DB.

        let encryptedImage = '';
        // If we want to return the content directly (to avoid CORS issues or just 1 request), we can download it here.
        // Downloading on server and sending as string might be safer/easier than client fetching public URL if CORS is strict.
        // Let's try to download if url exists.

        if (familyData.backgroundUrl && storage) {
            try {
                // Actually, if we stored the URL, the client can fetch it.
                // But fetching from "storage.googleapis.com" might need CORS config on the bucket.
                // Safest way: Server downloads and returns the base64 string.
                // Since it's encrypted text, it's small-ish.

                const bucket = storage.bucket();
                const file = bucket.file(`groups/${code}/background.enc`);
                const [content] = await file.download();
                encryptedImage = content.toString('utf-8');
            } catch (e) {
                console.error('Error fetching image', e);
                // If download fails, maybe it doesn't exist or permissions.
            }
        }

        return NextResponse.json({
            familyId: familyDoc.id,
            familyName: familyData.familyName,
            encryptedImage, // Send content directly
            members
        });

    } catch (error) {
        console.error('Validate family error', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
