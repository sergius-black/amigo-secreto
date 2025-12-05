import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { User } from 'lucide-react';

interface Member {
    name: string;
}

export function MemberList({ members }: { members: Member[] }) {
    if (!members.length) return null;

    return (
        <Card className="w-full bg-white/50 backdrop-blur-md mt-4">
            <CardHeader className="pb-2">
                <CardTitle className="text-lg text-slate-700 flex items-center gap-2">
                    <User className="h-4 w-4" />
                    ¿Quiénes están? ({members.length})
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="flex flex-wrap gap-2">
                    {members.map((member, i) => (
                        <span key={i} className="bg-red-100 text-red-800 text-sm font-medium px-2.5 py-0.5 rounded-full border border-red-200">
                            {member.name}
                        </span>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}
