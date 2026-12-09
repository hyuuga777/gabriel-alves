import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const session = await auth();
        if (!session?.user?.id || session.user.role !== 'ALUNO') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const assinatura = await prisma.assinatura.findFirst({
            where: { userId: session.user.id },
            orderBy: { createdAt: 'desc' },
            include: {
                plano: {
                    select: {
                        nome: true,
                        preco: true,
                        intervalo: true,
                        recursos: true,
                    },
                },
                pagamentos: {
                    orderBy: { createdAt: 'desc' },
                    take: 20,
                },
            },
        });

        return NextResponse.json({
            assinatura: assinatura
                ? {
                      id: assinatura.id,
                      status: assinatura.status,
                      dataInicio: assinatura.dataInicio,
                      dataFim: assinatura.dataFim,
                      valor: assinatura.valor,
                      plano: assinatura.plano,
                  }
                : null,
            pagamentos: assinatura?.pagamentos || [],
        });
    } catch (error) {
        console.error('[ALUNO_PAGAMENTOS_GET]', error);
        return NextResponse.json({ error: 'Erro ao carregar pagamentos' }, { status: 500 });
    }
}
