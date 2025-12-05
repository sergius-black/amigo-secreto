'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { encryptImage } from '@/lib/crypto';
import { Loader2, Copy, Check } from 'lucide-react';
import { toast } from 'sonner';

const formSchema = z.object({
    familyName: z.string().min(2, { message: 'El nombre de la familia debe tener al menos 2 caracteres.' }),
    creatorName: z.string().min(2, { message: 'Tu nombre debe tener al menos 2 caracteres.' }),
    creatorEmail: z.email({ message: 'Dirección de correo electrónico inválida.' }),
    matchTime: z.string().refine((val) => !isNaN(Date.parse(val)), {
        message: 'Por favor selecciona una fecha y hora válidas',
    }),
    price: z.string().optional(),
});

export function CreateFamilyForm() {
    const [loading, setLoading] = useState(false);
    const [createdCode, setCreatedCode] = useState<string | null>(null);
    const [error, setError] = useState('');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [copied, setCopied] = useState(false);

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            familyName: '',
            creatorName: '',
            creatorEmail: '',
            matchTime: (() => {
                const now = new Date();
                const tzOffset = now.getTimezoneOffset() * 60000;
                return new Date(now.getTime() - tzOffset).toISOString().slice(0, 16);
            })(),
            price: '',
        },
    });

    const generateUniqueCode = async (): Promise<string> => {
        let code = '';
        let available = false;
        while (!available) {
            code = Math.floor(100000 + Math.random() * 900000).toString();
            const res = await fetch('/api/family/check-code', {
                method: 'POST',
                body: JSON.stringify({ code })
            });
            const data = await res.json();
            available = data.available;
        }
        return code;
    };

    const processImage = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const base64 = e.target?.result as string;
                resolve(base64);
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    };

    async function onSubmit(values: z.infer<typeof formSchema>) {
        setLoading(true);
        setError('');

        try {
            const code = await generateUniqueCode();
            let encryptedImage = null;

            if (imageFile) {
                const base64Image = await processImage(imageFile);
                encryptedImage = encryptImage(base64Image, code);
            }

            const res = await fetch('/api/family/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...values,
                    matchTime: new Date(values.matchTime).toISOString(),
                    invitationCode: code,
                    encryptedImage
                })
            });

            if (!res.ok) throw new Error('Error al crear Amigo Secreto');

            setCreatedCode(code);
            toast.success('Amigo Secreto creado con éxito!');
        } catch (err) {
            setError('Algo salió mal. Por favor, inténtalo de nuevo.');
            console.error(err);
            toast.error('Error al crear Amigo Secreto');
        } finally {
            setLoading(false);
        }
    }

    const copyToClipboard = () => {
        if (!createdCode) return;
        const url = `${window.location.origin}/${createdCode}`;

        const copySuccess = () => {
            setCopied(true);
            toast.success('¡Enlace de invitación copiado! 📋');
            setTimeout(() => setCopied(false), 2000);
        };

        const copyError = () => {
            toast.error('Error al copiar. Por favor, selecciona y copia el enlace manualmente.');
        };

        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url)
                .then(copySuccess)
                .catch((err) => {
                    console.warn('Error al copiar en el portapapeles', err);
                });
        }
    };


    if (createdCode) {
        return (
            <Card className="w-full max-w-md mx-auto bg-white/95 backdrop-blur-sm shadow-xl border-green-500 border-2">
                <CardHeader className="text-center">
                    <div className="text-5xl mb-2">🎉</div>
                    <CardTitle className="text-2xl text-green-700">Amigo Secreto Creado!</CardTitle>
                    <CardDescription>!Sólo falta agregar a los participantes!</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="text-center">
                        <p className="text-sm text-gray-500 mb-1">Código de Invitación</p>
                        <div className="text-4xl font-mono font-bold tracking-widest text-slate-800">{createdCode}</div>
                    </div>

                    <div className="flex gap-2">
                        <Button onClick={copyToClipboard} className="w-full" variant="outline">
                            {copied ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}
                            {copied ? 'Copied Link!' : 'Copy Invite Link'}
                        </Button>
                    </div>

                    <div className="text-xs text-center text-gray-400">
                        ¡Comparte este código o enlace con tus familiares para que se unan!
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="w-full max-w-md mx-auto bg-white/95 backdrop-blur-sm shadow-xl">
            <CardHeader>
                <CardTitle className="text-2xl font-bold text-center text-red-600">Crear nuevo Amigo Secreto</CardTitle>
                <CardDescription className="text-center">Inicia un nuevo grupo de Amigo Secreto</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="familyName"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Nombre del Grupo</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Grupo de Amigo Secreto" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormItem>
                            <FormLabel>Foto de Fondo (Encriptada) - Opcional</FormLabel>
                            <FormControl>
                                <Input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                                />
                            </FormControl>
                            <p className="text-xs text-muted-foreground">Esta foto sólo será visible para las personas con el código de invitación.</p>
                        </FormItem>

                        <FormField
                            control={form.control}
                            name="creatorName"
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
                            name="creatorEmail"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Tu Correo Electrónico</FormLabel>
                                    <FormControl>
                                        <Input placeholder="viejopascuero@tumadre.cl" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="matchTime"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Fecha y Hora de Revelación</FormLabel>
                                    <FormControl>
                                        <Input type="datetime-local" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="price"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Monto Máximo del Regalo (Opcional)</FormLabel>
                                    <FormControl>
                                        <Input type="number" placeholder="10000" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {error && <div className="text-red-500 text-sm text-center">{error}</div>}

                        <Button type="submit" className="w-full bg-red-600 hover:bg-red-700" disabled={loading}>
                            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Crear Grupo y Obtener Código'}
                        </Button>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
}
