import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST(req: Request) {
    try {
        const body = await req.json().catch(() => null);
        if (!body || typeof body !== 'object') {
            return NextResponse.json({ error: 'Dados inválidos.' }, { status: 400 });
        }

        const { name, email, telefone, planId, paymentMethod, treinadorId } = body as Record<string, unknown>;

        if (
            typeof name !== 'string' || !name.trim() ||
            typeof email !== 'string' || !email.trim() || !email.includes('@') ||
            typeof planId !== 'string' || !planId.trim()
        ) {
            return NextResponse.json({ error: 'Nome, e-mail válido e plano são obrigatórios.' }, { status: 400 });
        }

        const plano = await prisma.plano.findUnique({ where: { id: planId.trim() } });
        if (!plano || !plano.ativo) {
            return NextResponse.json({ error: 'Plano selecionado não encontrado ou inativo.' }, { status: 404 });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const existingUser = await prisma.user.findUnique({ where: { email: normalizedEmail } });

        let resolvedTrainerId = typeof treinadorId === 'string' && treinadorId.trim() ? treinadorId.trim() : null;
        if (!resolvedTrainerId) {
            const defaultAdmin = await prisma.user.findFirst({
                where: { role: 'ADMIN' },
                select: { id: true },
            });
            resolvedTrainerId = defaultAdmin?.id || '';
        }

        if (!resolvedTrainerId) {
            return NextResponse.json({ error: 'Nenhum treinador disponível para vincular a assinatura.' }, { status: 400 });
        }

        const user = existingUser
            ? existingUser
            : await prisma.user.create({
                  data: {
                      name: name.trim(),
                      email: normalizedEmail,
                      telefone: typeof telefone === 'string' && telefone.trim() ? telefone.trim() : null,
                      password: await bcrypt.hash(Math.random().toString(36).slice(-10), 10),
                      role: 'ALUNO',
                      treinadorId: resolvedTrainerId,
                  },
              });

        const intervalMonths: Record<string, number> = {
            mensal: 1,
            trimestral: 3,
            semestral: 6,
            anual: 12,
        };
        const months = intervalMonths[plano.intervalo.toLowerCase()] ?? 1;
        const dataFim = new Date();
        dataFim.setMonth(dataFim.getMonth() + months);

        const assinatura = await prisma.assinatura.create({
            data: {
                userId: user.id,
                treinadorId: resolvedTrainerId,
                planoId: plano.id,
                status: 'SUSPENSA', // Aguardando confirmação real de pagamento
                dataInicio: new Date(),
                dataFim,
                valor: plano.preco,
            },
        });

        await prisma.pagamento.create({
            data: {
                assinaturaId: assinatura.id,
                valor: plano.preco,
                status: 'pending',
                metodoPagamento: paymentMethod === 'pix' ? 'pix' : 'credit_card',
                observacao: 'Pedido criado via checkout público (aguardando pagamento)',
            },
        });

        return NextResponse.json({
            success: true,
            assinaturaId: assinatura.id,
            status: 'pending',
            message: 'Pedido registrado! A assinatura será ativada após a confirmação do pagamento.',
        });
    } catch (error) {
        console.error('[CHECKOUT_POST]', error);
        return NextResponse.json({ error: 'Não foi possível processar o pedido.' }, { status: 500 });
    }
}
