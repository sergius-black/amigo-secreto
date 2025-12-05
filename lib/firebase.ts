import * as admin from 'firebase-admin';

if (!admin.apps.length) {
    const projectId = process.env.FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY;
    const storageBucket = process.env.FIREBASE_STORAGE_BUCKET;

    // Basic check to see if privateKey is real or placeholder
    const isPlaceholder = privateKey?.includes('Your Private Key Here');

    if (projectId && storageBucket) {
        try {
            if (clientEmail && privateKey && !isPlaceholder) {
                admin.initializeApp({
                    credential: admin.credential.cert({
                        projectId,
                        clientEmail,
                        privateKey: privateKey.replace(/\\n/g, '\n'),
                    }),
                    storageBucket: storageBucket,
                });
            } else {
                // Use Application Default Credentials
                admin.initializeApp({
                    credential: admin.credential.applicationDefault(),
                    projectId,
                    storageBucket,
                });
            }
        } catch (error: any) {
            console.error('Firebase admin initialization error', error.stack);
        }
    } else {
        console.warn('Firebase configuration missing (Project ID or Storage Bucket). Skipping initialization.');
    }
}

// Export firestore instance if initialized, otherwise a mock to satisfy build time requirements
export const db = admin.apps.length ? admin.firestore() : {
    collection: (_name: string) => ({
        doc: (_id?: string) => ({
            set: () => Promise.resolve(),
            update: () => Promise.resolve(),
            get: () => Promise.resolve({ exists: false, data: () => ({}) }),
        }),
        where: () => ({
            get: () => Promise.resolve({ empty: true, forEach: () => { } })
        })
    })
} as unknown as admin.firestore.Firestore;

export const storage = admin.apps.length ? admin.storage() : {
    bucket: () => ({
        file: () => ({
            save: () => Promise.resolve(),
            makePublic: () => Promise.resolve(),
            publicUrl: () => '',
        })
    })
} as any;
