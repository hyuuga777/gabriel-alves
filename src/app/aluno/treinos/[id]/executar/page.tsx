'use client';

import { Suspense, use, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, CheckCircle2, Clock, Check, Loader2 } from 'lucide-react';
import Link from 'next/link';

interface WorkoutExerciseItem {
    id: string;
    series: number;
    repeticoes: string;
    descanso: number;
    observacoes?: string | null;
    exercicio: {
        nome: string;
        videoUrl?: string | null;
        instrucoes?: string | null;
    };
}

interface WorkoutData {
    id: string;
    nome: string;
    descricao?: string | null;
    exercicios: WorkoutExerciseItem[];
}

interface ExerciseInputState {
    exercicioTreinoId: string;
    nome: string;
    carga: string;
    repeticoes: string;
    rpe: number;
    notas: string;
    concluido: boolean;
}

export default function ExecutarTreinoWrapper({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = use(params);
    return (
        <Suspense fallback={<div className="min-h-screen bg-background flex text-white items-center justify-center">Carregando Treino...</div>}>
            <ExecutarTreino id={resolvedParams.id} />
        </Suspense>
    );
}

function ExecutarTreino({ id }: { id: string }) {
    const router = useRouter();
    const [workout, setWorkout] = useState<WorkoutData | null>(null);
    const [items, setItems] = useState<ExerciseInputState[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [elapsedTime, setElapsedTime] = useState(0);
    const [startedAt] = useState(() => new Date().toISOString());
    const [isFinished, setIsFinished] = useState(false);

    useEffect(() => {
        const loadWorkout = async () => {
            setLoading(true);
            setError(null);
            try {
                const res = await fetch(`/api/aluno/treinos/${id}`);
                if (!res.ok) throw new Error('Treino não disponível.');
                const data: WorkoutData = await res.json();
                setWorkout(data);
                setItems(
                    (data.exercicios || []).map((ex) => ({
                        exercicioTreinoId: ex.id,
                        nome: ex.exercicio.nome,
                        carga: '',
                        repeticoes: ex.repeticoes || '',
                        rpe: 7,
                        notas: '',
                        concluido: false,
                    }))
                );
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Erro ao carregar treino.');
            } finally {
                setLoading(false);
            }
        };
        void loadWorkout();
    }, [id]);

    useEffect(() => {
        const timer = setInterval(() => {
            setElapsedTime((prev) => prev + 1);
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    const handleFinish = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!workout) return;
        setSubmitting(true);
        setError(null);
        try {
            const res = await fetch('/api/aluno/treinos/log', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    treinoId: workout.id,
                    treinoNome: workout.nome,
                    dataInicio: startedAt,
                    dataFim: new Date().toISOString(),
                    exercicios: items,
                }),
            });
            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.error || 'Não foi possível registrar o treino.');
            }
            setIsFinished(true);
            setTimeout(() => router.push('/aluno/dashboard'), 1500);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erro ao finalizar treino.');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-background text-white flex items-center justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin text-primary" />
                Carregando treino...
            </div>
        );
    }

    if (error && !workout) {
        return (
            <div className="min-h-screen bg-background text-white flex flex-col items-center justify-center p-6 text-center gap-4">
                <p className="text-red-400">{error}</p>
                <Link href="/aluno/treinos" className="text-primary hover:underline">Voltar para Meus Treinos</Link>
            </div>
        );
    }

    if (!workout) return null;

    if (isFinished) {
        return (
            <div className="min-h-screen bg-background text-white flex flex-col items-center justify-center p-6 text-center gap-4">
                <CheckCircle2 className="w-16 h-16 text-green-400" />
                <h1 className="text-2xl font-bold">Treino Concluído!</h1>
                <p className="text-gray-400">Tempo total: {formatTime(elapsedTime)}. Redirecionando...</p>
            </div>
        );
    }

    const completedCount = items.filter((item) => item.concluido).length;
    const progressPercentage = items.length > 0 ? (completedCount / items.length) * 100 : 0;

    return (
        <div className="min-h-screen bg-background text-foreground pb-24 px-6 py-8 max-w-4xl mx-auto">
            <header className="mb-6 flex items-center justify-between">
                <Link href={`/aluno/treinos/${id}`} className="inline-flex items-center text-sm text-gray-400 hover:text-white">
                    <ChevronLeft className="w-4 h-4 mr-1" />
                    Voltar
                </Link>
                <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-lg text-sm font-mono text-primary">
                    <Clock className="w-4 h-4" />
                    {formatTime(elapsedTime)}
                </div>
            </header>

            <h1 className="text-2xl font-bold text-white mb-2">{workout.nome}</h1>
            <div className="w-full bg-white/5 h-2 rounded-full mb-8 overflow-hidden">
                <div className="bg-primary h-full transition-all" style={{ width: `${progressPercentage}%` }} />
            </div>

            {error && (
                <div className="mb-6 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                    {error}
                </div>
            )}

            <form onSubmit={handleFinish} className="space-y-4">
                {items.map((item, idx) => (
                    <div key={item.exercicioTreinoId} className={`bg-[#111] border rounded-2xl p-5 space-y-4 ${item.concluido ? 'border-primary/40' : 'border-white/5'}`}>
                        <div className="flex items-center justify-between gap-4">
                            <h2 className="font-bold text-white text-lg">{item.nome}</h2>
                            <button
                                type="button"
                                onClick={() => setItems((prev) => prev.map((it, i) => i === idx ? { ...it, concluido: !it.concluido } : it))}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 ${item.concluido ? 'bg-primary text-black' : 'bg-white/5 text-gray-400'}`}
                            >
                                <Check className="w-4 h-4" />
                                {item.concluido ? 'Concluído' : 'Marcar'}
                            </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                                <label className="text-xs text-gray-400 block mb-1">Carga (kg)</label>
                                <input
                                    type="number"
                                    step="0.5"
                                    value={item.carga}
                                    onChange={(e) => setItems((prev) => prev.map((it, i) => i === idx ? { ...it, carga: e.target.value } : it))}
                                    className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-white"
                                    placeholder="0"
                                />
                            </div>
                            <div>
                                <label className="text-xs text-gray-400 block mb-1">Repetições</label>
                                <input
                                    type="number"
                                    value={item.repeticoes}
                                    onChange={(e) => setItems((prev) => prev.map((it, i) => i === idx ? { ...it, repeticoes: e.target.value } : it))}
                                    className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-white"
                                    placeholder="10"
                                />
                            </div>
                            <div>
                                <label className="text-xs text-gray-400 block mb-1">RPE (1-10)</label>
                                <input
                                    type="number"
                                    min={1}
                                    max={10}
                                    value={item.rpe}
                                    onChange={(e) => setItems((prev) => prev.map((it, i) => i === idx ? { ...it, rpe: Number(e.target.value) || 5 } : it))}
                                    className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-white"
                                />
                            </div>
                        </div>
                    </div>
                ))}

                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-primary hover:bg-primary/90 text-black font-bold py-4 rounded-xl flex items-center justify-center gap-2 disabled:opacity-50"
                >
                    {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
                    {submitting ? 'Salvando Treino...' : 'Finalizar Treino'}
                </button>
            </form>
        </div>
    );
}
