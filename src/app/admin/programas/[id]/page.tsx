'use client';

import { use, useEffect, useState } from 'react';
import { ArrowLeft, Save, Trash2, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface ProgramExercise {
    id: string;
    nome: string;
    grupoMuscular: string;
    series: number;
    repeticoes: string;
    intervalo: number;
}

interface ProgramDetail {
    id: string;
    titulo: string;
    descricao: string | null;
    tipo: string;
    exercicios: ProgramExercise[];
}

export default function EditProgramPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [savedMsg, setSavedMsg] = useState(false);

    const [title, setTitle] = useState('');
    const [tipo, setTipo] = useState('A');
    const [notes, setNotes] = useState('');
    const [exercises, setExercises] = useState<ProgramExercise[]>([]);

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            setError(null);
            try {
                const res = await fetch(`/api/admin/workouts/${id}`);
                if (!res.ok) throw new Error('Programa não encontrado.');
                const data: ProgramDetail = await res.json();
                setTitle(data.titulo || '');
                setTipo(data.tipo || 'A');
                setNotes(data.descricao || '');
                setExercises(Array.isArray(data.exercicios) ? data.exercicios : []);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Erro ao carregar programa.');
            } finally {
                setLoading(false);
            }
        };
        void load();
    }, [id]);

    const handleSave = async () => {
        setError(null);
        setSavedMsg(false);
        if (!title.trim()) {
            setError('Título é obrigatório.');
            return;
        }
        setSaving(true);
        try {
            const res = await fetch(`/api/admin/workouts/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    nome: title.trim(),
                    descricao: notes.trim(),
                    tipo,
                }),
            });
            if (!res.ok) throw new Error('Erro ao salvar alterações.');
            setSavedMsg(true);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erro ao salvar.');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm('Deseja realmente excluir este programa?')) return;
        setDeleting(true);
        try {
            const res = await fetch(`/api/admin/workouts/${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error('Erro ao excluir programa.');
            router.push('/admin/programas');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erro ao excluir.');
            setDeleting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20 text-gray-400 gap-2">
                <Loader2 className="w-5 h-5 animate-spin text-primary" />
                Carregando programa...
            </div>
        );
    }

    const totalSeries = exercises.reduce((acc, ex) => acc + (Number(ex.series) || 0), 0);

    return (
        <div className="max-w-[1400px] mx-auto p-6 flex flex-col lg:flex-row gap-8">
            <div className="flex-1 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-2">
                    <Link href="/admin/programas" className="flex items-center text-gray-400 hover:text-white transition-colors">
                        <ArrowLeft className="w-5 h-5 mr-2" />
                        <h1 className="text-xl font-bold text-white">Editar Modelo de Programa</h1>
                    </Link>
                    <div className="flex items-center gap-3">
                        {savedMsg && <span className="text-xs text-green-400 font-medium">Alterações salvas no banco</span>}
                        <button
                            type="button"
                            onClick={handleDelete}
                            disabled={deleting}
                            className="flex items-center gap-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 font-semibold rounded-lg text-sm disabled:opacity-50"
                        >
                            {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                            Excluir
                        </button>
                        <button
                            type="button"
                            onClick={handleSave}
                            disabled={saving}
                            className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-black font-bold rounded-lg text-sm disabled:opacity-50"
                        >
                            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                            Salvar Alterações
                        </button>
                    </div>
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
                            className="w-full bg-[#1a1a1a] border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary"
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
                        className="w-full bg-[#1a1a1a] border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary min-h-[100px] text-sm"
                    />
                </div>

                <div className="bg-[#111] border border-white/10 rounded-xl p-6 space-y-3">
                    <h2 className="text-base font-bold text-white">Exercícios ({exercises.length})</h2>
                    {exercises.length === 0 ? (
                        <p className="text-sm text-gray-400">Nenhum exercício vinculado a este programa.</p>
                    ) : (
                        exercises.map((ex) => (
                            <div key={ex.id} className="flex items-center justify-between bg-black/40 border border-white/5 rounded-lg px-4 py-3">
                                <div>
                                    <p className="text-sm font-bold text-white">{ex.nome}</p>
                                    <p className="text-xs text-gray-500">{ex.grupoMuscular}</p>
                                </div>
                                <div className="text-xs text-gray-300">
                                    {ex.series}x {ex.repeticoes} • {ex.intervalo}s descanso
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            <div className="w-full lg:w-[300px]">
                <div className="bg-[#111] border border-white/10 rounded-xl p-6 space-y-4 text-sm">
                    <h3 className="font-bold text-white">Resumo</h3>
                    <div className="flex justify-between">
                        <span className="text-gray-400">Total de Exercícios</span>
                        <span className="font-bold text-white">{exercises.length}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-400">Total de Séries</span>
                        <span className="font-bold text-white">{totalSeries}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
