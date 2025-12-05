'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import confetti from 'canvas-confetti';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Loader2 } from 'lucide-react';

const formSchema = z.object({
    name: z.string().min(2, { message: 'El nombre debe tener al menos 2 caracteres.' }),
    email: z.email({ message: 'Error de email' }),
});

interface JoinFamilyFormProps {
    familyId: string;
    familyName: string;
    onSuccess?: (member: any) => void;
}

export function JoinFamilyForm({ familyId, familyName, onSuccess }: JoinFamilyFormProps) {
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: '',
            email: '',
        },
    });

    async function onSubmit(values: z.infer<typeof formSchema>) {
        setLoading(true);
        setError('');

        try {
            const res = await fetch('/api/family/join', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    familyId,
                    ...values
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Error al unirse al grupo');
            }

            setSuccess(true);
            fireConfetti();
            if (onSuccess) onSuccess(data.member);
        } catch (err: any) {
            setError(err.message || 'Algo salió mal.');
        } finally {
            setLoading(false);
        }
    }

    function fireConfetti() {
        const duration = 3 * 1000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };
        const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

        const interval: any = setInterval(function () {
            const timeLeft = animationEnd - Date.now();
            if (timeLeft <= 0) return clearInterval(interval);
            const particleCount = 50 * (timeLeft / duration);
            confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
            confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
        }, 250);
    }

    if (success) {
        return (
            <Card className="w-full bg-white/60 border-2 border-green-500 shadow-xl animate-in fade-in zoom-in duration-500">
                <CardHeader className="text-center">
                    <div className="text-6xl mb-4">🎅🏖️</div>
                    <CardTitle className="text-2xl font-bold text-green-700">¡Estás dentro!</CardTitle>
                    <CardDescription>
                        Te has unido al grupo de Amigo Secreto - <strong>{familyName}</strong>.
                        <br />
                        ¡Espera el correo con tu asignación!
                    </CardDescription>
                </CardHeader>
            </Card>
        );
    }

    return (
        <Card className="w-full bg-white/70 backdrop-blur-md shadow-2xl border-t-8 border-t-red-500">
            <CardHeader className="space-y-1">
                <CardTitle className="text-2xl font-bold text-center text-red-600">Unirse a {familyName}</CardTitle>
                <CardDescription className="text-center text-amber-600 font-medium">
                    Ingresa tus datos para participar
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Tu Nombre</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Viejo Pascuero" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Tu Correo Electrónico</FormLabel>
                                    <FormControl>
                                        <Input placeholder="viejo.pascuero@tumadre.com" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {error && <div className="text-red-500 text-sm text-center">{error}</div>}

                        <Button
                            type="submit"
                            className="w-full bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 text-white font-bold py-2 shadow-lg"
                            disabled={loading}
                        >
                            {loading ? <Loader2 className="animate-spin mr-2" /> : 'Únete a la Celebración! 🎁'}
                        </Button>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
}
