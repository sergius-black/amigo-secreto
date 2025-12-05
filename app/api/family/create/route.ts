import { db, storage } from '@/lib/firebase';
import { NextRequest, NextResponse } from 'next/server';
import { CloudTasksClient } from '@google-cloud/tasks';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { familyName, creatorName, creatorEmail, invitationCode, encryptedImage, matchTime, price } = body;

        if (!familyName || !creatorName || !creatorEmail || !invitationCode) {
            return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
        }

        // Check code availability
        const codeCheck = await db.collection('groups').where('invitationCode', '==', invitationCode).get();
        if (!codeCheck.empty) {
            return NextResponse.json({ error: 'Code already taken' }, { status: 409 });
        }

        let backgroundUrl = '';

        if (encryptedImage && storage) {
            try {
                const bucket = storage.bucket();
                const file = bucket.file(`groups/${invitationCode}/background.enc`);
                // Save string directly
                await file.save(encryptedImage);
                await file.makePublic();
                backgroundUrl = file.publicUrl();
            } catch (e) {
                console.error('Storage error', e);
                // Proceed without image if storage fails (optional)
            }
        }

        const familyRef = db.collection('groups').doc();
        await familyRef.set({
            familyName,
            invitationCode,
            backgroundUrl,
            matchTime: matchTime || null,
            price: price || null,
            createdAt: new Date().toISOString()
        });

        // Add creator as member
        await familyRef.collection('members').add({
            name: creatorName,
            email: creatorEmail,
            createdAt: new Date().toISOString(),
            match: null
        });

        // Schedule Task
        if (matchTime) {
            try {
                // Note: Cloud Tasks requires credentials (default in Cloud Run) and enabled API
                const tasksClient = new CloudTasksClient();
                const project = process.env.FIREBASE_PROJECT_ID;
                const queue = process.env.SERVICE_NAME || 'some-queue';
                const location = process.env.REGION || 'us-central1';

                if (project) {
                    const parent = tasksClient.queuePath(project, location, queue);
                    // Use the host from request, assuming it is publicly accessible (Cloud Run)
                    const url = `https://${req.headers.get('host')}/api/match`;

                    const serviceAccountEmail = process.env.SERVICE_ACCOUNT_EMAIL || process.env.FIREBASE_CLIENT_EMAIL;
                    const task = {
                        httpRequest: {
                            httpMethod: 'POST' as const,
                            url,
                            body: Buffer.from(JSON.stringify({ familyId: familyRef.id })).toString('base64'),
                            headers: {
                                'Content-Type': 'application/json',
                            },
                            oidcToken: {
                                serviceAccountEmail,
                            },
                        },
                        scheduleTime: {
                            seconds: Math.floor(new Date(matchTime).getTime() / 1000),
                        },
                    };

                    await tasksClient.createTask({ parent, task });
                    console.log(`Task scheduled for family ${familyRef.id} at ${matchTime}`);
                } else {
                    console.warn('Project ID missing, skipping Cloud Task scheduling');
                }
            } catch (e) {
                console.error('Failed to schedule Cloud Task', e);
                // We don't fail the request, just log error. 
                // In a real app, maybe alert the user or use a queue for retries.
            }
        }

        return NextResponse.json({ success: true, familyId: familyRef.id });

    } catch (error: any) {
        console.error('Create family error', error);
        return NextResponse.json({ error: 'Internal Error' }, { status: 500 });
    }
}
