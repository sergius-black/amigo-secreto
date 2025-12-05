import { db } from '@/lib/firebase';
import { sendEmail } from '@/lib/mailer';
import { NextRequest, NextResponse } from 'next/server';

interface Member {
    id: string;
    name: string;
    email: string;
}

export async function POST(req: NextRequest) {
    try {
        let familyId;
        try {
            const body = await req.json();
            familyId = body.familyId;
        } catch (e) {
            // Body might be empty
        }

        let groupsDocs;
        if (familyId) {
            const doc = await db.collection('groups').doc(familyId).get();
            if (!doc.exists) {
                return NextResponse.json({ error: 'Family not found' }, { status: 404 });
            }
            groupsDocs = [doc];
        } else {
            const snapshot = await db.collection('groups').get();
            groupsDocs = snapshot.docs;
        }

        const results = [];

        for (const familyDoc of groupsDocs) {
            const familyData = familyDoc.data();
            if (!familyData) continue;

            const membersRef = familyDoc.ref.collection('members');
            const membersSnapshot = await membersRef.get();

            const members: Member[] = membersSnapshot.docs.map(doc => ({
                id: doc.id,
                name: doc.data().name,
                email: doc.data().email
            }));

            if (members.length < 2) {
                results.push({ family: familyData.familyName, status: 'Not enough members' });
                continue;
            }

            // Check if already matched (check first member)
            const firstMemberMatch = membersSnapshot.docs[0].data().match;
            if (firstMemberMatch) {
                results.push({ family: familyData.familyName, status: 'Already matched' });
                continue;
            }

            // Shuffle
            const shuffled = [...members];
            for (let i = shuffled.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
            }

            // Circular match
            const matches = [];
            for (let i = 0; i < shuffled.length; i++) {
                const giver = shuffled[i];
                const receiver = shuffled[(i + 1) % shuffled.length];
                matches.push({ giver, receiver });
            }

            // Save and Send
            await Promise.all(matches.map(async ({ giver, receiver }) => {
                await membersRef.doc(giver.id).update({
                    match: { name: receiver.name, email: receiver.email }
                });

                const priceHtml = familyData.price
                    ? `<p style="font-size: 14px; color: #555;">Monto sugerido: <strong>$${familyData.price}</strong></p>`
                    : '';

                const html = `
                    <div style="font-family: sans-serif; padding: 20px; background-color: #f0fdf4; border-radius: 10px;">
                      <h1 style="color: #166534;">🎄 Amigo Secreto: ${familyData.familyName} 🎁</h1>
                      <p>Hola <strong>${giver.name}</strong>!</p>
                      <p>Ya partió el Amigo Secreto!. Te tocó regalarle a:</p>
                      <div style="background: white; padding: 15px; border-radius: 8px; margin: 20px 0; border: 2px dashed #166534;">
                        <h2 style="color: #dc2626; margin: 0; text-align: center;">${receiver.name}</h2>
                      </div>
                      ${priceHtml}
                      <p>Acuérdate de comprarle algo piola y bonito.</p>
                      <p>¡Felices fiestas! 🎅🏖️</p>
                    </div>
                  `;
                await sendEmail(giver.email, `Amigo Secreto: ${familyData.familyName}`, html);
            }));

            results.push({ family: familyData.familyName, status: 'Matched and Emailed' });
        }

        return NextResponse.json({ success: true, results });

    } catch (error: any) {
        console.error('Match error', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
