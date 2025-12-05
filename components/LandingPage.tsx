'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

export function LandingPage() {
    const [code, setCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const router = useRouter();

    const handleJoin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (code.length !== 6) {
            setError('El código de invitación debe tener 6 dígitos.');
            return;
        }
        setLoading(true);
        setError('');

        try {
            const res = await fetch('/api/family/validate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code })
            });

            if (res.ok) {
                router.push(`/${code}`);
            } else {
                setError('Código de invitación inválido. Por favor, inténtalo de nuevo.');
            }
        } catch (err) {
            setError('Algo salió mal.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card className="w-full max-w-md bg-white/95 backdrop-blur-sm shadow-2xl border-t-8 border-t-red-500">
            <CardHeader className="text-center">
                <div className="text-6xl mb-4 animate-bounce">🎄</div>
                <CardTitle className="text-3xl font-bold text-red-600">Amigo Secreto</CardTitle>
                <CardDescription className="text-amber-600 font-medium text-lg">
                    Edición de Navidad 2025 ☀️
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <form onSubmit={handleJoin} className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700">¿Tienes un Código de Invitación?</label>
                        <Input
                            placeholder="123456"
                            className="text-center text-2xl tracking-widest font-mono h-14"
                            maxLength={6}
                            value={code}
                            onChange={(e) => {
                                setCode(e.target.value.replace(/\D/g, ''));
                                setError('');
                            }}
                        />
                    </div>

                    {error && (
                        <div className="p-3 bg-red-100 border border-red-200 text-red-700 rounded-md text-sm text-center animate-in slide-in-from-top-1">
                            {error}
                        </div>
                    )}

                    <Button
                        type="submit"
                        className="w-full bg-green-600 hover:bg-green-700 h-12 text-lg"
                        disabled={loading}
                    >
                        {loading ? <Loader2 className="animate-spin mr-2" /> : 'Ingresar al Grupo'}
                    </Button>
                </form>

                <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t border-gray-300" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-white px-2 text-gray-500">Or</span>
                    </div>
                </div>

                <div className="text-center">
                    <Link href="/create">
                        <Button variant="ghost" className="text-red-600 hover:text-red-700 hover:bg-red-50">
                            Crear un Nuevo Grupo de Amigo Secreto →
                        </Button>
                    </Link>
                </div>
            </CardContent>
        </Card>
    );
}
