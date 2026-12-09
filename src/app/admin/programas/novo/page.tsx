'use client';

import { useState, useEffect } from 'react';
import { ArrowLeft, Plus, Save, Loader2, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface ExerciseOption {
    id: string;
    nome: string;
    grupoMuscular: string;
}

interface SelectedExercise {
    exercicioId: string;
    nome: string;
    grupoMuscular: string;
    series: number;
    repeticoes: string;
    descanso: number;
    observacoes: string;
}

export default function NewProgramPage() {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [title, setTitle] = useState('');
    const [tipo, setTipo] = useState('A');
    const [notes, setNotes] = useState('');
    const [availableExercises, setAvailableExercises] = useState<ExerciseOption[]>([]);
    const [selectedExercises, setSelectedExercises] = useState<SelectedExercise[]>([]);
    const [selectedExerciseId, setSelectedExerciseId] = useState('');

    useEffect(() => {
        const loadExercises = async () => {
            try {
                const res = await fetch('/api/admin/exercises');
                if (res.ok) {
                    const data = await res.json();
                    setAvailableExercises(Array.isArray(data) ? data : []);
                }
            } catch (err) {
                console.error('Erro ao carregar exercícios:', err);
            }
        };
        void loadExercises();
    }, []);

    const handleAddExercise = () => {
        if (!selectedExerciseId) return;
        const found = availableExercises.find((ex) => ex.id === selectedExerciseId);
        if (!found) return;
        setSelectedExercises((prev) => [
            ...prev,
            {
                exercicioId: found.id,
                nome: found.nome,
                grupoMuscular: found.grupoMuscular,
                series: 3,
                repeticoes: '10-12',
                descanso: 60,
                observacoes: '',
            },
        ]);
        setSelectedExerciseId('');
    };

    const handleRemoveExercise = (index: number) => {
        setSelectedExercises((prev) => prev.filter((_, i) => i !== index));
    };

    const handleSave = async () => {
        setError(null);
        if (!title.trim()) {
            setError('Informe o título do programa.');
            return;
        }
        if (selectedExercises.length === 0) {
            setError('Adicione pelo menos um exercício ao programa.');
            return;
        }

        setIsSubmitting(true);
        try {
            const res = await fetch('/api/admin/workouts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    nome: title.trim(),
                    descricao: notes.trim(),
                    tipo,
                    exercises: selectedExercises.map((ex) => ({
                        exercicioId: ex.exercicioId,
                        series: ex.series,
                        repeticoes: ex.repeticoes,
                        descanso: ex.descanso,
                        observacoes: ex.observacoes,
                    })),
                }),
            });

            if (!res.ok) {
                const msg = await res.text();
                throw new Error(msg || 'Não foi possível salvar o programa.');
            }

            router.push('/admin/programas');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erro ao salvar programa.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const totalSeries = selectedExercises.reduce((acc, ex) => acc + (Number(ex.series) || 0), 0);

    return (
        <div className="max-w-[1400px] mx-auto p-6 flex flex-col lg:flex-row gap-8">
            <div className="flex-1 space-y-6">
                <div className="flex items-center justify-between mb-2">
                    <Link href="/admin/programas" className="flex items-center text-gray-400 hover:text-white transition-colors">
                        <ArrowLeft className="w-5 h-5 mr-2" />
                        <h1 className="text-xl font-bold text-white">Criar Novo Modelo</h1>
                    </Link>
                    <button
                        type="button"
                        onClick={handleSave}
                        disabled={isSubmitting}
                        className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-black font-bold rounded-lg text-sm transition-colors disabled:opacity-50"
                    >
                        {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        Salvar Programa
                    </button>
                </div>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-3 rounded-lg">
                        {error}
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-[3fr,1fr] gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-400">Título do Programa de Treino</label>
                        <input
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Ex: Hipertrofia Intermediário"
                            className="w-full bg-[#1a1a1a] border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary placeholder:text-gray-600"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-400">Divisão / Tipo</label>
                        <select
                            value={tipo}
                            onChange={(e) => setTipo(e.target.value)}
                            className="w-full bg-[#1a1a1a] border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary"
                        >
                            <option value="A">Treino A</option>
                            <option value="B">Treino B</option>
                            <option value="C">Treino C</option>
                            <option value="D">Treino D</option>
                            <option value="Fullbody">Fullbody</option>
                        </select>
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-400">Nota do Programa</label>
                    <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Descreva os objetivos e instruções gerais..."
                        className="w-full bg-[#1a1a1a] border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary min-h-[100px] text-sm leading-relaxed placeholder:text-gray-600"
                    />
                </div>

                <div className="bg-[#111] border border-white/10 rounded-xl p-4 space-y-4">
                    <h2 className="text-base font-bold text-white">Adicionar Exercício da Biblioteca</h2>
                    <div className="flex flex-col sm:flex-row gap-3">
                        <select
                            value={selectedExerciseId}
                            onChange={(e) => setSelectedExerciseId(e.target.value)}
                            className="flex-1 bg-[#1a1a1a] border border-white/10 rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-primary"
                        >
                            <option value="">Selecione um exercício...</option>
                            {availableExercises.map((ex) => (
                                <option key={ex.id} value={ex.id}>
                                    {ex.nome} ({ex.grupoMuscular})
                                </option>
                            ))}
                        </select>
                        <button
                            type="button"
                            onClick={handleAddExercise}
                            disabled={!selectedExerciseId}
                            className="flex items-center justify-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-black font-bold rounded-lg text-sm transition-colors disabled:opacity-40"
                        >
                            <Plus className="w-4 h-4" />
                            Adicionar
                        </button>
                    </div>

                    {selectedExercises.length > 0 && (
                        <div className="space-y-3 pt-2">
                            {selectedExercises.map((ex, idx) => (
                                <div key={`${ex.exercicioId}-${idx}`} className="bg-black/40 border border-white/5 rounded-lg p-3 grid grid-cols-1 sm:grid-cols-5 gap-3 items-center">
                                    <div className="sm:col-span-2">
                                        <p className="text-sm font-bold text-white">{ex.nome}</p>
                                        <p className="text-xs text-gray-500">{ex.grupoMuscular}</p>
                                    </div>
                                    <input
                                        type="number"
                                        min={1}
                                        value={ex.series}
                                        onChange={(e) => {
                                            const val = Number(e.target.value) || 1;
                                            setSelectedExercises((prev) => prev.map((item, i) => i === idx ? { ...item, series: val } : item));
                                        }}
                                        placeholder="Séries"
                                        className="bg-[#1a1a1a] border border-white/10 rounded px-2 py-1.5 text-xs text-white"
                                    />
                                    <input
                                        type="text"
                                        value={ex.repeticoes}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            setSelectedExercises((prev) => prev.map((item, i) => i === idx ? { ...item, repeticoes: val } : item));
                                        }}
                                        placeholder="Repetições"
                                        className="bg-[#1a1a1a] border border-white/10 rounded px-2 py-1.5 text-xs text-white"
                                    />
                                    <div className="flex items-center justify-end gap-2">
                                        <input
                                            type="number"
                                            min={0}
                                            value={ex.descanso}
                                            onChange={(e) => {
                                                const val = Number(e.target.value) || 0;
                                                setSelectedExercises((prev) => prev.map((item, i) => i === idx ? { ...item, descanso: val } : item));
                                            }}
                                            placeholder="Descanso (s)"
                                            className="w-20 bg-[#1a1a1a] border border-white/10 rounded px-2 py-1.5 text-xs text-white"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveExercise(idx)}
                                            className="p-1.5 text-gray-400 hover:text-red-400"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="w-full lg:w-[300px] space-y-6">
                <div className="bg-[#111] border border-white/10 rounded-xl p-6">
                    <h3 className="font-bold text-white mb-6">Resumo</h3>
                    <div className="space-y-4 text-sm">
                        <div className="flex justify-between items-center">
                            <span className="text-gray-400">Total de Exercícios</span>
                            <span className="font-bold text-white">{selectedExercises.length}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-gray-400">Total de Séries</span>
                            <span className="font-bold text-white">{totalSeries}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
