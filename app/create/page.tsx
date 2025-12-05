import { CreateFamilyForm } from '@/components/CreateFamilyForm';
import Link from 'next/link';

export default function CreateFamilyPage() {
    return (
        <main className="min-h-screen w-full flex flex-col items-center justify-center p-4 bg-gradient-to-br from-sky-400 via-amber-200 to-red-300">
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-10 right-10 text-9xl opacity-20 transform rotate-12">☀️</div>
                <div className="absolute bottom-10 left-10 text-9xl opacity-20 transform -rotate-12">🎁</div>
            </div>

            <div className="z-10 w-full max-w-md">
                <CreateFamilyForm />
                <div className="mt-8 text-center">
                    <Link href="/" className="text-white font-medium hover:underline text-shadow">
                        ← Volver
                    </Link>
                </div>
            </div>
        </main>
    );
}
