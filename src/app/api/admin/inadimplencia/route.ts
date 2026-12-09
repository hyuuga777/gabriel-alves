import { auth } from "@/lib/auth.config";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
    try {
        const session = await auth();
        if (!session?.user?.id || (session.user.role !== 'ADMIN' && session.user.role !== 'TREINADOR')) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const hoje = new Date();
        const daquiA7Dias = new Date();
        daquiA7Dias.setDate(daquiA7Dias.getDate() + 7);

        const trainerFilter = session.user.role === 'TREINADOR' ? { treinadorId: session.user.id } : {};

        const inadimplentes = await prisma.user.findMany({
            where: {
                role: 'ALUNO',
                ...trainerFilter,
                assinaturas: {
                    some: {
                        ...trainerFilter,
                        OR: [
                            { status: { in: ['EXPIRADA', 'SUSPENSA', 'CANCELADA'] } },
                            { dataFim: { lt: daquiA7Dias } }
                        ]
                    }
                }
            },
            select: {
                id: true,
                name: true,
                email: true,
                telefone: true,
                avatar: true,
                assinaturas: {
                    orderBy: { createdAt: 'desc' },
                    take: 1,
                    select: {
                        status: true,
                        dataFim: true,
                        plano: {
                            select: {
                                nome: true
                            }
                        }
                    }
                }
            }
        });

        const formatados = inadimplentes.map(user => {
            const assinatura = user.assinaturas?.[0];
            const isVencido = assinatura?.dataFim ? new Date(assinatura.dataFim) < hoje : false;
            const statusFinal = (assinatura?.status === 'ATIVA' && isVencido) ? 'EXPIRADA' : assinatura?.status;

            return {
                id: user.id,
                name: user.name,
                email: user.email,
                telefone: user.telefone,
                avatar: user.avatar,
                plano: assinatura?.plano?.nome || 'Sem Plano',
                dataFim: assinatura?.dataFim,
                status: statusFinal,
                isVencido
            };
        });

        return NextResponse.json(formatados);
    } catch (error) {
        console.error("[ADMIN_INADIMPLENCIA_GET]", error);
        return NextResponse.json({ error: "Erro ao carregar inadimplência." }, { status: 500 });
    }
}
