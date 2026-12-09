import Link from 'next/link';
import { Plus, Dumbbell, Users } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function WorkoutsPage() {
    const session = await auth();
    if (!session?.user?.id || (session.user.role !== 'ADMIN' && session.user.role !== 'TREINADOR')) {
        redirect('/login');
    }

    const workouts = await prisma.treino.findMany({
        where: session.user.role === 'TREINADOR' ? { treinadorId: session.user.id } : undefined,
        orderBy: { updatedAt: 'desc' },
        include: {
            _count: {
                select: { exercicios: true, atribuicoes: true }
            }
        }
    });

    return (
        <div className="max-w-7xl mx-auto space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-1">Programas de Treino</h1>
                    <p className="text-gray-400 text-sm">Gerencie os modelos de treinos disponíveis.</p>
                </div>
                <Link
                    href="/admin/programas/novo"
                    className="bg-primary hover:bg-primary/90 text-black font-bold px-4 py-2 rounded-lg flex items-center gap-2 transition-colors text-sm"
                >
                    <Plus className="w-4 h-4" />
                    Novo Programa
                </Link>
            </div>

            {workouts.length === 0 ? (
                <div className="bg-[#111] border border-white/5 rounded-xl p-12 text-center">
                    <Dumbbell className="w-10 h-10 text-gray-600 mx-auto mb-3" />
                    <h2 className="text-lg font-bold text-white mb-1">Nenhum programa cadastrado</h2>
                    <p className="text-sm text-gray-400 mb-6">Crie seu primeiro modelo de treino para começar a atribuir aos alunos.</p>
                    <Link
                        href="/admin/programas/novo"
                        className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 text-black font-bold px-4 py-2 rounded-lg text-sm transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                        Novo Programa
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {workouts.map((workout) => (
                        <Link
                            key={workout.id}
                            href={`/admin/programas/${workout.id}`}
                            className="block"
                        >
                            <div className="bg-[#111] border border-white/5 rounded-xl p-6 hover:border-primary/30 transition-colors group h-full flex flex-col">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
                                        <span className="font-bold text-lg">{workout.tipo}</span>
                                    </div>
                                    <span className="text-xs text-gray-500">
                                        {new Date(workout.updatedAt).toLocaleDateString('pt-BR')}
                                    </span>
                                </div>

                                <h3 className="text-lg font-bold text-white mb-2 group-hover:text-primary transition-colors">
                                    {workout.nome}
                                </h3>
                                <p className="text-sm text-gray-400 line-clamp-2 flex-1 mb-4">
                                    {workout.descricao || 'Sem descrição'}
                                </p>

                                <div className="flex items-center justify-between pt-4 border-t border-white/5 text-xs text-gray-400">
                                    <span className="flex items-center gap-1.5">
                                        <Dumbbell className="w-3.5 h-3.5 text-primary" />
                                        {workout._count.exercicios} exercícios
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                        <Users className="w-3.5 h-3.5 text-blue-400" />
                                        {workout._count.atribuicoes} alunos
                                    </span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
