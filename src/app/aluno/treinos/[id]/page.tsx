import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft, Clock, Dumbbell, PlayCircle, Info } from 'lucide-react';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

interface Props {
    params: Promise<{ id: string }>;
}

export default async function TreinoDetailsPage({ params }: Props) {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== 'ALUNO') {
        redirect('/login');
    }

    const { id: treinoId } = await params;

    const assignment = await prisma.atribuicaoTreino.findUnique({
        where: {
            treinoId_alunoId: {
                treinoId,
                alunoId: session.user.id,
            },
        },
        include: {
            treino: {
                include: {
                    exercicios: {
                        orderBy: { ordem: 'asc' },
                        include: {
                            exercicio: {
                                select: {
                                    nome: true,
                                    grupoMuscular: true,
                                    videoUrl: true,
                                    instrucoes: true,
                                },
                            },
                        },
                    },
                },
            },
        },
    });

    if (!assignment || !assignment.ativo || !assignment.treino) {
        notFound();
    }

    const { treino } = assignment;
    const estimatedTime = Math.max(15, treino.exercicios.length * 10);

    return (
        <div className="min-h-screen bg-background text-foreground pb-32 px-6 py-8">
            <header className="mb-8 max-w-4xl mx-auto flex flex-col gap-4">
                <Link
                    href="/aluno/treinos"
                    className="inline-flex items-center text-sm text-gray-400 hover:text-white transition-colors w-fit"
                >
                    <ChevronLeft className="w-4 h-4 mr-1" />
                    Voltar para Treinos
                </Link>

                <div>
                    <h1 className="text-3xl font-extrabold text-white mb-2">{treino.nome}</h1>
                    {treino.descricao && (
                        <p className="text-gray-400 text-sm">{treino.descricao}</p>
                    )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 mt-2">
                    <div className="flex gap-4">
                        <span className="flex items-center gap-1.5 text-sm text-gray-300 bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
                            <Dumbbell className="w-4 h-4 text-primary" />
                            <span className="font-medium text-white">{treino.exercicios.length}</span> exercícios
                        </span>
                        <span className="flex items-center gap-1.5 text-sm text-gray-300 bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
                            <Clock className="w-4 h-4 text-primary" />
                            <span className="font-medium text-white">~{estimatedTime}</span> min
                        </span>
                    </div>

                    <Link
                        href={`/aluno/treinos/${treino.id}/executar`}
                        className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 text-black font-bold px-6 py-3 rounded-xl transition-colors"
                    >
                        <PlayCircle className="w-5 h-5" />
                        Iniciar Treino
                    </Link>
                </div>
            </header>

            <main className="max-w-4xl mx-auto">
                <div className="space-y-4">
                    {treino.exercicios.map((item, index) => (
                        <div key={item.id} className="bg-[#111] border border-white/5 rounded-2xl overflow-hidden group">
                            <div className="p-5 sm:p-6">
                                <div className="flex justify-between items-start mb-4">
                                    <span className="inline-flex text-[10px] font-bold uppercase tracking-wider bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-1 rounded-md">
                                        {item.exercicio.grupoMuscular}
                                    </span>
                                    <span className="text-gray-600 font-mono text-sm font-bold">
                                        {String(index + 1).padStart(2, '0')}
                                    </span>
                                </div>

                                <h2 className="text-xl font-bold text-white mb-4">{item.exercicio.nome}</h2>

                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                                    <div className="bg-black/30 border border-white/5 rounded-xl p-3 flex flex-col items-center justify-center text-center">
                                        <span className="text-xs text-gray-500 mb-1">Séries</span>
                                        <span className="font-bold text-white text-lg">{item.series}</span>
                                    </div>
                                    <div className="bg-black/30 border border-white/5 rounded-xl p-3 flex flex-col items-center justify-center text-center">
                                        <span className="text-xs text-gray-500 mb-1">Repetições</span>
                                        <span className="font-bold text-white text-lg">{item.repeticoes}</span>
                                    </div>
                                    <div className="bg-black/30 border border-white/5 rounded-xl p-3 flex flex-col items-center justify-center text-center">
                                        <span className="text-xs text-gray-500 mb-1">Descanso</span>
                                        <span className="font-bold text-white text-lg">{item.descanso}s</span>
                                    </div>
                                    <div className="bg-black/30 border border-white/5 rounded-xl p-3 flex flex-col items-center justify-center text-center">
                                        <span className="text-xs text-gray-500 mb-1">Observação</span>
                                        <span className="font-bold text-white text-sm truncate max-w-full">{item.observacoes || '-'}</span>
                                    </div>
                                </div>

                                {item.exercicio.instrucoes && (
                                    <div className="flex items-start gap-2 text-xs text-gray-400 bg-white/[0.02] p-3 rounded-xl border border-white/5">
                                        <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                                        <p>{item.exercicio.instrucoes}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </main>
        </div>
    );
}
