'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { PublicNavbar } from '@/components/public-navbar';
import { Footer } from '@/components/footer';
import { motion } from 'framer-motion';
import { Check, Lock, CreditCard, ShieldCheck } from 'lucide-react';
import { Suspense, useState, useEffect } from 'react';

interface CheckoutPlan {
    id: string;
    nome: string;
    preco: number;
    intervalo: string;
}

function CheckoutContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const planParam = searchParams.get('plan') || searchParams.get('planId') || '';
    const treinadorId = searchParams.get('treinadorId');
    const [selectedPlan, setSelectedPlan] = useState<CheckoutPlan | null>(null);
    const [loadingPlan, setLoadingPlan] = useState(true);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [telefone, setTelefone] = useState('');
    const [paymentMethod, setPaymentMethod] = useState<'credit_card' | 'pix'>('credit_card');
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    useEffect(() => {
        const loadPlan = async () => {
            setLoadingPlan(true);
            try {
                const res = await fetch('/api/plans');
                if (res.ok) {
                    const data: CheckoutPlan[] = await res.json();
                    const list = Array.isArray(data) ? data : [];
                    const found = list.find((p) => p.id === planParam) || list[0] || null;
                    setSelectedPlan(found);
                }
            } catch (err) {
                console.error('Erro ao carregar plano no checkout:', err);
            } finally {
                setLoadingPlan(false);
            }
        };
        void loadPlan();
    }, [planParam]);

    const handleConfirm = async () => {
        setError(null);
        if (!selectedPlan) {
            setError('Nenhum plano válido selecionado.');
            return;
        }
        if (!name.trim() || !email.trim() || !email.includes('@')) {
            setError('Preencha nome completo e e-mail válido.');
            return;
        }

        setIsSubmitting(true);
        try {
            const res = await fetch('/api/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: name.trim(),
                    email: email.trim(),
                    telefone: telefone.trim(),
                    planId: selectedPlan.id,
                    paymentMethod,
                    treinadorId,
                }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.error || 'Não foi possível concluir o pedido.');
            setIsSuccess(true);
            setTimeout(() => {
                router.push('/login?message=Pedido registrado! Sua assinatura será ativada após a confirmação do pagamento.');
            }, 3000);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erro ao processar checkout.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loadingPlan) {
        return <div className="text-center text-muted-foreground py-12">Carregando plano...</div>;
    }

    if (!selectedPlan) {
        return (
            <div className="max-w-xl mx-auto glass p-8 rounded-2xl text-center">
                <p className="text-muted-foreground">Nenhum plano disponível para contratação no momento.</p>
            </div>
        );
    }

    if (isSuccess) {
        return (
            <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-2xl mx-auto glass p-12 rounded-3xl text-center shadow-2xl border-primary/20"
            >
                <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Check className="w-10 h-10 text-primary" />
                </div>
                <h2 className="text-3xl font-bold mb-4">Pagamento Confirmado!</h2>
                <p className="text-muted-foreground text-lg mb-8 italic">
                    "Sua jornada de transformação começa agora. Em instantes você receberá um e-mail com as instruções de acesso."
                </p>
                <div className="animate-pulse text-sm text-primary/60">
                    Redirecionando para login...
                </div>
            </motion.div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Coluna Principal - Formulário */}
            <div className="lg:col-span-2 space-y-8">
                {/* Dados Pessoais */}
                <div className="glass p-8 rounded-2xl">
                    <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                        <span className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-sm font-bold">1</span>
                        Dados Pessoais
                    </h2>
                    {treinadorId && <input type="hidden" name="treinadorId" value={treinadorId} />}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Nome Completo</label>
                            <input value={name} onChange={(e) => setName(e.target.value)} type="text" className="w-full p-3 rounded-lg bg-input border border-border focus:ring-2 focus:ring-primary outline-none transition-all" placeholder="Seu nome" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Email</label>
                            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" className="w-full p-3 rounded-lg bg-input border border-border focus:ring-2 focus:ring-primary outline-none transition-all" placeholder="seu@email.com" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs uppercase tracking-wider font-bold text-muted-foreground">CPF</label>
                            <input type="text" className="w-full p-3 rounded-lg bg-input border border-border focus:ring-2 focus:ring-primary outline-none transition-all" placeholder="000.000.000-00" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Celular</label>
                            <input value={telefone} onChange={(e) => setTelefone(e.target.value)} type="text" className="w-full p-3 rounded-lg bg-input border border-border focus:ring-2 focus:ring-primary outline-none transition-all" placeholder="(11) 99999-9999" />
                        </div>
                    </div>
                </div>

                {/* Endereço */}
                <div className="glass p-8 rounded-2xl">
                    <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                        <span className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-sm font-bold">2</span>
                        Endereço
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-xs uppercase tracking-wider font-bold text-muted-foreground">CEP</label>
                            <input type="text" className="w-full p-3 rounded-lg bg-input border border-border focus:ring-2 focus:ring-primary outline-none transition-all" placeholder="00000-000" />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Rua</label>
                            <input type="text" className="w-full p-3 rounded-lg bg-input border border-border focus:ring-2 focus:ring-primary outline-none transition-all" placeholder="Nome da rua" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Número</label>
                            <input type="text" className="w-full p-3 rounded-lg bg-input border border-border focus:ring-2 focus:ring-primary outline-none transition-all" placeholder="123" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Complemento</label>
                            <input type="text" className="w-full p-3 rounded-lg bg-input border border-border focus:ring-2 focus:ring-primary outline-none transition-all" placeholder="Apto, Sala, Bloco..." />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Bairro</label>
                            <input type="text" className="w-full p-3 rounded-lg bg-input border border-border focus:ring-2 focus:ring-primary outline-none transition-all" placeholder="Bairro" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Cidade</label>
                            <input type="text" className="w-full p-3 rounded-lg bg-input border border-border focus:ring-2 focus:ring-primary outline-none transition-all" placeholder="Cidade" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Estado</label>
                            <input type="text" className="w-full p-3 rounded-lg bg-input border border-border focus:ring-2 focus:ring-primary outline-none transition-all" placeholder="Estado (ex: SP)" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs uppercase tracking-wider font-bold text-muted-foreground">País</label>
                            <input type="text" className="w-full p-3 rounded-lg bg-input border border-border focus:ring-2 focus:ring-primary outline-none transition-all" placeholder="País" defaultValue="Brasil" />
                        </div>
                    </div>
                </div>

                {/* Pagamento */}
                <div className="glass p-8 rounded-2xl">
                    <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                        <span className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-sm font-bold">3</span>
                        Pagamento Seguro
                    </h2>

                    <div className="flex gap-4 mb-6">
                        <button
                            type="button"
                            onClick={() => setPaymentMethod('credit_card')}
                            className={`flex-1 py-4 border rounded-lg flex flex-col items-center justify-center gap-2 transition-colors ${paymentMethod === 'credit_card' ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-input/50 text-muted-foreground'}`}
                        >
                            <CreditCard className="w-6 h-6" />
                            <span className="font-semibold uppercase text-xs tracking-widest">Cartão de Crédito</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setPaymentMethod('pix')}
                            className={`flex-1 py-4 border rounded-lg flex flex-col items-center justify-center gap-2 transition-colors group ${paymentMethod === 'pix' ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-input/50 text-muted-foreground'}`}
                        >
                            <span className="text-2xl group-hover:scale-110 transition-transform">💠</span>
                            <span className="font-medium uppercase text-xs tracking-widest">Pix (-5%)</span>
                        </button>
                    </div>

                    <div className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Número do Cartão</label>
                            <input type="text" className="w-full p-3 rounded-lg bg-input border border-border focus:ring-2 focus:ring-primary outline-none transition-all" placeholder="0000 0000 0000 0000" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Validade</label>
                                <input type="text" className="w-full p-3 rounded-lg bg-input border border-border focus:ring-2 focus:ring-primary outline-none transition-all" placeholder="MM/AA" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs uppercase tracking-wider font-bold text-muted-foreground">CVV</label>
                                <input type="text" className="w-full p-3 rounded-lg bg-input border border-border focus:ring-2 focus:ring-primary outline-none transition-all" placeholder="123" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Nome no Cartão</label>
                            <input type="text" className="w-full p-3 rounded-lg bg-input border border-border focus:ring-2 focus:ring-primary outline-none transition-all" placeholder="Como impresso no cartão" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Coluna Lateral - Resumo */}
            <div className="lg:col-span-1">
                <div className="glass p-6 rounded-2xl sticky top-24">
                    <h3 className="font-bold text-lg mb-6 uppercase tracking-wider">Resumo do Pedido</h3>

                    <div className="flex justify-between mb-4 pb-4 border-b border-white/10">
                        <div>
                            <p className="font-bold text-white">{selectedPlan.nome}</p>
                            <p className="text-xs text-muted-foreground">{selectedPlan.intervalo}</p>
                        </div>
                        <p className="font-bold text-primary">R$ {selectedPlan.preco.toFixed(2)}</p>
                    </div>

                    <div className="flex justify-between items-center text-xl font-bold mb-8">
                        <span>Total:</span>
                        <span className="text-white">R$ {selectedPlan.preco.toFixed(2)}</span>
                    </div>

                    {error && (
                        <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                            {error}
                        </div>
                    )}

                    <ul className="space-y-3 mb-8">
                        <li className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Check className="w-4 h-4 text-primary" /> Garantia de 7 dias
                        </li>
                        <li className="flex items-center gap-2 text-sm text-muted-foreground">
                            <ShieldCheck className="w-4 h-4 text-primary" /> Pagamento 100% seguro
                        </li>
                        <li className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Lock className="w-4 h-4 text-primary" /> Dados criptografados
                        </li>
                    </ul>

                    <button 
                        onClick={handleConfirm}
                        disabled={isSubmitting}
                        className="w-full py-4 gradient-primary rounded-xl font-black text-white hover-lift shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed group flex items-center justify-center gap-2"
                    >
                        {isSubmitting ? (
                            <>
                                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                Processando...
                            </>
                        ) : (
                            <>Confirmar Assinatura</>
                        )}
                    </button>

                    <p className="text-[10px] text-center text-muted-foreground mt-4 leading-relaxed uppercase opacity-50">
                        Ao assinar, você concorda com nossos <br /> Termos de Uso e Política de Privacidade.
                    </p>
                </div>
            </div>
        </div>
    );
}

export default function CheckoutPage() {
    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col">
            <PublicNavbar />
            <main className="flex-grow pt-32 pb-20 px-6">
                <div className="text-center mb-12">
                    <h1 className="text-3xl font-bold mb-2">Finalizar Contratação</h1>
                    <p className="text-muted-foreground">Falta pouco para começar sua transformação.</p>
                </div>
                <Suspense fallback={<div className="text-center">Carregando...</div>}>
                    <CheckoutContent />
                </Suspense>
            </main>
            <Footer />
        </div>
    );
}
