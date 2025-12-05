'use client';
import { useEffect, useState } from 'react';
import { decryptImage } from '@/lib/crypto';
import { JoinFamilyForm } from './JoinFamilyForm';
import { MemberList } from './MemberList';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export function JoinFamilyPageContent({ family, code }: { family: any, code: string }) {
    const [bgImage, setBgImage] = useState('');
    const [members, setMembers] = useState(family.members || []);
    const [hasJoined, setHasJoined] = useState(false);

    const handleSuccess = (newMember: any) => {
        setMembers((prev: any[]) => [...prev, newMember]);
        setHasJoined(true);
    };

    useEffect(() => {
        if (hasJoined && family.encryptedImage) {
            try {
                const decrypted = decryptImage(family.encryptedImage, code);
                if (decrypted) setBgImage(decrypted);
            } catch (e) {
                console.error('Decryption failed');
            }
        }
    }, [hasJoined, family.encryptedImage, code]);

    return (
        <main className="min-h-screen w-full flex flex-col items-center justify-center p-4 bg-slate-100 relative overflow-hidden">
            {bgImage ? (
                <div
                    className="absolute inset-0 z-0 opacity-40 bg-contain bg-center bg-no-repeat transition-all duration-1000"
                    style={{ backgroundImage: `url(${bgImage})` }}
                />
            ) : (
                <div className="absolute inset-0 z-0 bg-gradient-to-br from-sky-400 via-amber-200 to-red-300" />
            )}

            {/* Decorative */}
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
                <div className="absolute top-10 right-10 text-9xl opacity-20 transform rotate-12">☀️</div>
                <div className="absolute bottom-10 left-10 text-9xl opacity-20 transform -rotate-12">🎁</div>
            </div>

            <div className="z-10 w-full max-w-md">
                <JoinFamilyForm
                    familyId={family.familyId}
                    familyName={family.familyName}
                    onSuccess={handleSuccess}
                />
                <MemberList members={members} />
                <div className="mt-4 flex justify-center">
                    <Link href="/">
                        <Button variant="ghost" className="text-gray-600 hover:text-gray-900 hover:bg-white/50">
                            ← No es mi grupo
                        </Button>
                    </Link>
                </div>
            </div>
        </main>
    )
}
