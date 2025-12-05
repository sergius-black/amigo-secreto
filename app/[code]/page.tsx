import { getFamilyByCode } from '@/lib/family';
import { JoinFamilyPageContent } from '@/components/JoinFamilyPageContent';
import { notFound } from 'next/navigation';

export default async function JoinPage(props: { params: Promise<{ code: string }> }) {
    const params = await props.params;
    const family = await getFamilyByCode(params.code);
    if (!family) notFound();

    return <JoinFamilyPageContent family={family} code={params.code} />;
}
