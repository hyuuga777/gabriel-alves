'use client';

import { PublicNavbar } from '@/components/public-navbar';
import { Footer } from '@/components/footer';
import { Mail, MessageCircle, MapPin, Send, Loader2, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';

export default function ContatoPage() {
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [assunto, setAssunto] = useState('Dúvida sobre Planos');
    const [mensagem, setMensagem] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);
        if (!nome.trim() || !email.trim() || !mensagem.trim()) {
            setError('Preencha todos os campos obrigatórios.');
            return;
        }
        setSubmitting(true);
        try {
            const res = await fetch('/api/contato', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nome, email, assunto, mensagem }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.error || 'Erro ao enviar mensagem.');
            setSuccess(data.message || 'Mensagem enviada com sucesso!');
            setNome('');
            setEmail('');
            setMensagem('');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erro ao enviar mensagem.');
        } finally {
            setSubmitting(false);
        }
    };
    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col">
            <PublicNavbar />

            <main className="flex-grow pt-32 pb-20 px-6">
                <section className="max-w-6xl mx-auto">
                    <div className="text-center mb-16">
                        <h1 className="text-4xl font-bold mb-6">Fale Conosco</h1>
                        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                            Dúvidas sobre os planos? Quer saber mais sobre a metodologia?
                            Nossa equipe está pronta para te atender.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        {/* Info Cards */}
                        <div className="space-y-6">
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="glass p-6 rounded-xl flex items-center gap-6"
                            >
                                <div className="p-4 bg-primary/20 rounded-full">
                                    <MessageCircle className="w-8 h-8 text-primary" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg">WhatsApp</h3>
                                    <p className="text-muted-foreground mb-1">Atendimento rápido</p>
                                    <a href="#" className="text-primary font-medium hover:underline">(11) 99999-9999</a>
                                </div>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.1 }}
                                className="glass p-6 rounded-xl flex items-center gap-6"
                            >
                                <div className="p-4 bg-accent/20 rounded-full">
                                    <Mail className="w-8 h-8 text-accent" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg">Email</h3>
                                    <p className="text-muted-foreground mb-1">Para parcerias e suporte</p>
                                    <a href="mailto:contato@gabrielalves.com.br" className="text-accent font-medium hover:underline">contato@gabrielalves.com.br</a>
                                </div>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.2 }}
                                className="glass p-6 rounded-xl flex items-center gap-6"
                            >
                                <div className="p-4 bg-purple-500/20 rounded-full">
                                    <MapPin className="w-8 h-8 text-purple-400" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg">Escritório</h3>
                                    <p className="text-muted-foreground">Av. Paulista, 1000 - SP</p>
                                    <span className="text-sm text-muted-foreground block mt-1">Visitas com agendamento</span>
                                </div>
                            </motion.div>
                        </div>

                        {/* Form */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="glass p-8 rounded-2xl"
                        >
                            <h2 className="text-2xl font-bold mb-6">Envie uma mensagem</h2>
                            {error && (
                                <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                                    {error}
                                </div>
                            )}
                            {success && (
                                <div className="mb-4 p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400 text-sm flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4" />
                                    {success}
                                </div>
                            )}
                            <form className="space-y-4" onSubmit={handleSubmit}>
                                <div>
                                    <label className="block text-sm font-medium mb-2">Nome</label>
                                    <input required value={nome} onChange={(e) => setNome(e.target.value)} type="text" className="w-full p-3 rounded-lg bg-input border border-border focus:ring-2 focus:ring-primary outline-none transition-all" placeholder="Seu nome" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2">Email</label>
                                    <input required value={email} onChange={(e) => setEmail(e.target.value)} type="email" className="w-full p-3 rounded-lg bg-input border border-border focus:ring-2 focus:ring-primary outline-none transition-all" placeholder="seu@email.com" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2">Assunto</label>
                                    <select value={assunto} onChange={(e) => setAssunto(e.target.value)} className="w-full p-3 rounded-lg bg-input border border-border focus:ring-2 focus:ring-primary outline-none transition-all">
                                        <option value="Dúvida sobre Planos">Dúvida sobre Planos</option>
                                        <option value="Suporte Técnico">Suporte Técnico</option>
                                        <option value="Parcerias">Parcerias</option>
                                        <option value="Outros">Outros</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2">Mensagem</label>
                                    <textarea required value={mensagem} onChange={(e) => setMensagem(e.target.value)} rows={4} className="w-full p-3 rounded-lg bg-input border border-border focus:ring-2 focus:ring-primary outline-none transition-all" placeholder="Como podemos ajudar?" />
                                </div>
                                <button type="submit" disabled={submitting} className="w-full py-4 gradient-primary rounded-xl font-bold flex items-center justify-center gap-2 hover-lift disabled:opacity-50">
                                    {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                                    {submitting ? 'Enviando...' : 'Enviar Mensagem'}
                                </button>
                            </form>
                        </motion.div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
