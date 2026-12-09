import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

export async function GET(req: Request) {
    try {
        const session = await auth();
        if (!session?.user?.id || (session.user.role !== 'ADMIN' && session.user.role !== 'TREINADOR')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const showAll = searchParams.get('all') === 'true';

        const transactions = await prisma.pagamento.findMany({
            where: session.user.role === 'TREINADOR' ? { assinatura: { treinadorId: session.user.id } } : undefined,
            ...(showAll ? {} : { take: 10 }),
            orderBy: { createdAt: 'desc' },
            include: {
                assinatura: {
                    include: {
                        user: { select: { name: true, email: true, avatar: true } },
                        plano: { select: { nome: true } }
                    }
                }
            }
        });

        const formattedTransactions = transactions.map(t => ({
            id: t.id,
            user: {
                name: t.assinatura.user.name,
                email: t.assinatura.user.email,
                avatar: t.assinatura.user.avatar,
            },
            plan: t.assinatura.plano.nome,
            amount: t.valor,
            status: t.status, // approved, pending, rejected
            method: t.metodoPagamento,
            date: t.createdAt
        }));

        return NextResponse.json(formattedTransactions);

    } catch (error) {
        console.error('Error fetching transactions:', error);
        return NextResponse.json({ error: 'Não foi possível carregar as transações.' }, { status: 500 });
    }
}
