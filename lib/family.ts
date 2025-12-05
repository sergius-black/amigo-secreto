import { db, storage } from '@/lib/firebase';

export async function getFamilyByCode(code: string) {
    if (!code) return null;
    try {
        const snapshot = await db.collection('groups')
            .where('invitationCode', '==', code)
            .limit(1)
            .get();

        if (snapshot.empty) return null;
        const doc = snapshot.docs[0];
        const data = doc.data();

        // Get members
        const membersSnapshot = await doc.ref.collection('members').get();
        const members = membersSnapshot.docs.map(d => ({ name: d.data().name }));

        let encryptedImage = '';
        if (data.backgroundUrl && storage) {
            try {
                const bucket = storage.bucket();
                const file = bucket.file(`groups/${code}/background.enc`);
                const [content] = await file.download();
                encryptedImage = content.toString('utf-8');
            } catch (e) {
                console.error('Error fetching background image:', e);
            }
        }

        return {
            familyId: doc.id,
            familyName: data.familyName,
            encryptedImage,
            members
        };
    } catch (error) {
        console.error('Error getting family:', error);
        return null;
    }
}
