'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CreditCard, CheckCircle, Clock, XCircle, Loader2 } from 'lucide-react';

interface PaymentItem {
    id: string;
    valor: number;
    status: string;
    metodoPagamento: string;
    createdAt: string;
}

interface SubscriptionData {
    status: string;
    dataFim: string | null;
    valor: number;
    plano: {
        nome: string;
        preco: number;
        intervalo: string;
        recursos: string;
    };
}

export default function StudentPaymentsPage() {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [subscription, setSubscription] = useState<SubscriptionData | null>(null);
    const [payments, setPayments] = useState<PaymentItem[]>([]);

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            setError(null);
            try {
                const res = await fetch('/api/aluno/pagamentos');
                if (!res.ok) throw new Error('Não foi possível carregar os dados de assinatura.');
                const data = await res.json();
                setSubscription(data.assinatura || null);
                setPayments(Array.isArray(data.pagamentos) ? data.pagamentos : []);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Erro ao carregar pagamentos.');
            } finally {
                setLoading(false);
            }
        };
        void load();
    }, []);

    let features: string[] = [];
    if (subscription?.plano?.recursos) {
        try {
            const parsed = JSON.parse(subscription.plano.recursos);
            features = Array.isArray(parsed) ? parsed.map(String) : [];
        } catch {
            features = subscription.plano.recursos.split(',').map((s) => s.trim()).filter(Boolean);
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-background text-foreground px-6 py-16 flex items-center justify-center gap-2 text-gray-400">
                <Loader2 className="w-5 h-5 animate-spin text-primary" />
                Carregando assinatura...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background text-foreground px-6 py-8">
            <header className="mb-8">
                <h1 className="text-2xl font-bold text-white mb-2">Pagamentos e Assinatura</h1>
                <p className="text-gray-400 text-sm">Gerencie seu plano e histórico.</p>
            </header>

            {error && (
                <div className="mb-6 bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-4 rounded-xl">
                    {error}
                </div>
            )}

            <div className="space-y-6">
                {subscription ? (
                    <div className="bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 rounded-2xl p-6">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <span className="bg-primary text-black text-xs font-bold px-2 py-1 rounded mb-2 inline-block">
                                    {subscription.status}
                                </span>
                                <h2 className="text-xl font-bold text-white">{subscription.plano.nome}</h2>
                            </div>
                            <CreditCard className="w-8 h-8 text-primary" />
                        </div>
                        {features.length > 0 && (
                            <div className="space-y-2 text-sm text-gray-300">
                                {features.map((feat, idx) => (
                                    <p key={idx} className="flex items-center gap-2">
                                        <CheckCircle className="w-4 h-4 text-green-400" /> {feat}
                                    </p>
                                ))}
                            </div>
                        )}
                        <div className="mt-6 pt-6 border-t border-white/10 flex justify-between items-center">
                            <span className="text-xs text-gray-400">
                                {subscription.dataFim
                                    ? `Vencimento: ${new Date(subscription.dataFim).toLocaleDateString('pt-BR')}`
                                    : 'Sem data de vencimento'}
                            </span>
                            <span className="font-bold text-white">
                                R$ {(subscription.plano.preco ?? subscription.valor).toFixed(2)}/{subscription.plano.intervalo}
                            </span>
                        </div>
                    </div>
                ) : (
                    <div className="bg-[#111] border border-white/5 rounded-2xl p-6 text-center">
                        <p className="text-gray-400 text-sm mb-4">Nenhuma assinatura vinculada à sua conta.</p>
                        <Link href="/assinar" className="text-primary text-sm font-bold hover:underline">
                            Ver planos disponíveis
                        </Link>
                    </div>
                )}

                <div>
                    <h3 className="font-bold text-white mb-4">Histórico Recente</h3>
                    <div className="bg-[#111] border border-white/5 rounded-2xl overflow-hidden">
                        {payments.length === 0 ? (
                            <p className="p-6 text-center text-sm text-gray-500">Nenhum pagamento registrado ainda.</p>
                        ) : (
                            payments.map((p) => (
                                <div key={p.id} className="flex items-center justify-between p-4 border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                            p.status === 'approved'
                                                ? 'bg-green-500/10 text-green-400'
                                                : p.status === 'pending'
                                                    ? 'bg-yellow-500/10 text-yellow-400'
                                                    : 'bg-red-500/10 text-red-400'
                                        }`}>
                                            {p.status === 'approved' ? (
                                                <CheckCircle className="w-5 h-5" />
                                            ) : p.status === 'pending' ? (
                                                <Clock className="w-5 h-5" />
                                            ) : (
                                                <XCircle className="w-5 h-5" />
                                            )}
                                        </div>
                                        <div>
                                            <p className="text-white font-medium capitalize">{p.metodoPagamento}</p>
                                            <p className="text-xs text-gray-500">
                                                {new Date(p.createdAt).toLocaleDateString('pt-BR')} • {p.status}
                                            </p>
                                        </div>
                                    </div>
                                    <span className="font-bold text-white">R$ {p.valor.toFixed(2)}</span>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                <div className="text-center pt-4">
                    <p className="text-xs text-gray-500 mb-2">Precisa alterar seu plano ou forma de pagamento?</p>
                    <Link href="/aluno/chat" className="text-primary text-sm font-medium hover:underline">
                        Falar com seu treinador no Chat
                    </Link>
                </div>
            </div>
        </div>
    );
}
