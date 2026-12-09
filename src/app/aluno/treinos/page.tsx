import { Dumbbell, Clock, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function StudentWorkoutsPage() {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== 'ALUNO') {
        redirect('/login');
    }

    const assignedWorkouts = await prisma.atribuicaoTreino.findMany({
        where: {
            alunoId: session.user.id,
            ativo: true,
        },
        include: {
            treino: {
                include: {
                    exercicios: {
                        orderBy: { ordem: 'asc' },
                        include: {
                            exercicio: {
                                select: { nome: true },
                            },
                        },
                    },
                },
            },
        },
        orderBy: { updatedAt: 'desc' },
    });

    return (
        <div className="min-h-screen bg-background text-foreground pb-20 px-6 py-8">
            <header className="mb-8 max-w-7xl mx-auto">
                <h1 className="text-3xl font-bold text-white mb-2">Meus Treinos</h1>
                <p className="text-gray-400">Selecione um treino da sua rotina para iniciar.</p>
            </header>

            <main className="max-w-7xl mx-auto">
                {assignedWorkouts.length === 0 ? (
                    <div className="text-center py-16 bg-[#111] rounded-2xl border border-white/5 border-dashed">
                        <Dumbbell className="w-12 h-12 mx-auto mb-4 opacity-20 text-white" />
                        <p className="text-gray-400">Nenhum treino atribuído ainda.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {assignedWorkouts.map(({ treino }) => {
                            const previewExercicios = treino.exercicios
                                .slice(0, 3)
                                .map((item) => item.exercicio.nome)
                                .join(', ');
                            const estimatedTime = Math.max(15, treino.exercicios.length * 10);

                            return (
                                <Link key={treino.id} href={`/aluno/treinos/${treino.id}`} className="block h-full">
                                    <div className="h-full bg-[#111] border border-white/5 p-6 rounded-2xl flex flex-col group hover:border-primary/40 hover:bg-[#151515] transition-all relative overflow-hidden">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="w-14 h-14 rounded-xl bg-gray-800/50 flex items-center justify-center text-primary border border-white/5 shadow-inner">
                                                <Dumbbell className="w-7 h-7" />
                                            </div>
                                            <span className="text-xs font-bold uppercase tracking-wider text-primary bg-primary/10 px-3 py-1 rounded-full border border-primary/20">
                                                Treino {treino.tipo}
                                            </span>
                                        </div>

                                        <div className="mb-4 flex-grow">
                                            <h3 className="font-bold text-white text-xl mb-2 group-hover:text-primary transition-colors">
                                                {treino.nome}
                                            </h3>
                                            <p className="text-sm text-gray-400 line-clamp-2">
                                                {treino.descricao || 'Programa prescrito pelo seu treinador.'}
                                            </p>
                                        </div>

                                        <div className="mb-6 p-3 rounded-lg bg-black/40 border border-white/5">
                                            <p className="text-xs text-gray-400 italic line-clamp-1">
                                                <span className="font-semibold not-italic">Exercícios:</span>{' '}
                                                {previewExercicios || 'Sem exercícios'}
                                                {treino.exercicios.length > 3 ? '...' : ''}
                                            </p>
                                        </div>

                                        <div className="flex items-center justify-between border-t border-white/5 pt-4 mt-auto">
                                            <div className="flex gap-4">
                                                <span className="flex items-center gap-1.5 text-sm text-gray-400">
                                                    <Dumbbell className="w-4 h-4 text-primary" />
                                                    <span className="font-medium text-gray-200">{treino.exercicios.length}</span> ex.
                                                </span>
                                                <span className="flex items-center gap-1.5 text-sm text-gray-400">
                                                    <Clock className="w-4 h-4 text-primary" />
                                                    <span className="font-medium text-gray-200">~{estimatedTime}</span> min
                                                </span>
                                            </div>

                                            <span className="text-primary text-sm font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform cursor-pointer">
                                                Detalhes <ChevronRight className="w-4 h-4" />
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
}
