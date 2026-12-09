import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

export async function GET(req: Request) {
    // Pegar periodo da URL antes do try/catch para usar no mock também
    const { searchParams } = new URL(req.url);
    const period = searchParams.get('period') || '6m';

    try {
        const session = await auth();
        if (!session?.user?.id || (session.user.role !== 'ADMIN' && session.user.role !== 'TREINADOR')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const trainerSubFilter = session.user.role === 'TREINADOR' ? { treinadorId: session.user.id } : {};
        const trainerPayFilter = session.user.role === 'TREINADOR' ? { assinatura: { treinadorId: session.user.id } } : {};

        // 1. Receita Total
        const totalRevenueAgg = await prisma.pagamento.aggregate({
            _sum: { valor: true },
            where: { status: 'approved', ...trainerPayFilter }
        });
        const totalRevenue = totalRevenueAgg._sum.valor || 0;

        // 2. Assinantes Ativos
        const activeSubscribersCount = await prisma.assinatura.count({
            where: { status: 'ATIVA', ...trainerSubFilter }
        });

        // 3. MRR
        const activeSubscriptions = await prisma.assinatura.findMany({
            where: { status: 'ATIVA', ...trainerSubFilter },
            include: { plano: true }
        });
        let mrr = 0;
        activeSubscriptions.forEach(sub => {
            let price = sub.plano.preco;
            const intervalo = sub.plano.intervalo.toLowerCase();
            if (intervalo === 'anual') price = price / 12;
            else if (intervalo === 'semestral') price = price / 6;
            else if (intervalo === 'trimestral') price = price / 3;
            mrr += price;
        });

        // 4. Ticket Médio
        const approvedTransactionsCount = await prisma.pagamento.count({
            where: { status: 'approved', ...trainerPayFilter }
        });
        const ticketMedio = approvedTransactionsCount > 0 ? totalRevenue / approvedTransactionsCount : 0;

        // 5. Gráfico Real
        let startDate = new Date();
        let granularity: 'day' | 'month' = 'month';
        let loops = 6;

        switch (period) {
            case '1m': startDate.setDate(startDate.getDate() - 30); granularity = 'day'; loops = 30; break;
            case '3m': startDate.setMonth(startDate.getMonth() - 3); granularity = 'month'; loops = 3; break;
            case '6m': startDate.setMonth(startDate.getMonth() - 6); granularity = 'month'; loops = 6; break;
            case '1y': startDate.setFullYear(startDate.getFullYear() - 1); granularity = 'month'; loops = 12; break;
            default: startDate.setMonth(startDate.getMonth() - 6); loops = 6;
        }

        const payments = await prisma.pagamento.findMany({
            where: { status: 'approved', createdAt: { gte: startDate } },
            orderBy: { createdAt: 'asc' }
        });

        const chartData = [];
        if (granularity === 'day') {
            for (let i = loops - 1; i >= 0; i--) {
                const d = new Date();
                d.setDate(d.getDate() - i);
                const dayKey = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
                const total = payments
                    .filter(p => p.createdAt.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) === dayKey)
                    .reduce((acc, curr) => acc + curr.valor, 0);
                chartData.push({ name: dayKey, value: total });
            }
        } else {
            for (let i = loops - 1; i >= 0; i--) {
                const d = new Date();
                d.setMonth(d.getMonth() - i);
                const monthKey = d.toLocaleString('pt-BR', { month: 'short' });
                const name = monthKey.charAt(0).toUpperCase() + monthKey.slice(1);
                const targetMonth = d.getMonth();
                const targetYear = d.getFullYear();
                const total = payments
                    .filter(p => p.createdAt.getMonth() === targetMonth && p.createdAt.getFullYear() === targetYear)
                    .reduce((acc, curr) => acc + curr.valor, 0);
                chartData.push({ name, value: total });
            }
        }

        return NextResponse.json({ totalRevenue, mrr, activeSubscribers: activeSubscribersCount, ticketMedio, chartData });

    } catch (error) {
        console.error('Error fetching financial stats:', error);
        return NextResponse.json(
            { error: 'Não foi possível carregar os dados financeiros.' },
            { status: 500 }
        );
    }
}
