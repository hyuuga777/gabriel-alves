import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
    try {
        const body = await req.json().catch(() => null);
        if (!body || typeof body !== 'object') {
            return NextResponse.json({ error: 'Corpo inválido' }, { status: 400 });
        }

        const { nome, email, assunto, mensagem } = body as Record<string, unknown>;
        if (
            typeof nome !== 'string' || !nome.trim() ||
            typeof email !== 'string' || !email.trim() || !email.includes('@') ||
            typeof mensagem !== 'string' || !mensagem.trim()
        ) {
            return NextResponse.json({ error: 'Preencha nome, e-mail válido e mensagem.' }, { status: 400 });
        }

        const admin = await prisma.user.findFirst({
            where: { role: 'ADMIN' },
            select: { id: true },
        });

        if (admin) {
            await prisma.notificacao.create({
                data: {
                    userId: admin.id,
                    tipo: 'CONTATO_SITE',
                    titulo: `Contato: ${typeof assunto === 'string' && assunto.trim() ? assunto.trim() : 'Geral'}`,
                    mensagem: `${nome.trim()} (${email.trim()}): ${mensagem.trim()}`,
                    link: '/admin/atividades',
                },
            });
        }

        return NextResponse.json({ success: true, message: 'Mensagem registrada com sucesso!' });
    } catch (error) {
        console.error('[CONTATO_POST]', error);
        return NextResponse.json({ error: 'Erro ao registrar mensagem de contato.' }, { status: 500 });
    }
}
