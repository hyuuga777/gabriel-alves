import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

function serializeJsonField(value: unknown): string | null {
    if (value === null || value === undefined || value === '') return null;
    if (typeof value === 'string') return value;
    try {
        return JSON.stringify(value);
    } catch {
        return null;
    }
}

function parseJsonField(value: string | null): Record<string, unknown> | undefined {
    if (!value) return undefined;
    try {
        const parsed = JSON.parse(value);
        return parsed && typeof parsed === 'object' ? parsed : undefined;
    } catch {
        return undefined;
    }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const session = await auth();
        if (!session?.user?.id || (session.user.role !== 'ADMIN' && session.user.role !== 'TREINADOR')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const existing = await prisma.avaliacao.findUnique({
            where: { id },
            select: { id: true, treinadorId: true },
        });
        if (!existing) {
            return NextResponse.json({ error: 'Avaliação não encontrada' }, { status: 404 });
        }
        if (session.user.role === 'TREINADOR' && existing.treinadorId !== session.user.id) {
            return NextResponse.json({ error: 'Sem permissão' }, { status: 403 });
        }

        const body = await req.json().catch(() => null);
        if (!body || typeof body !== 'object') {
            return NextResponse.json({ error: 'Corpo inválido' }, { status: 400 });
        }

        const { tipo, data, peso, observacoes, bioimpedancia, dobrasCutaneas, perimetros } = body as Record<string, unknown>;
        const parsedDate = data ? new Date(String(data)) : new Date();
        if (Number.isNaN(parsedDate.getTime())) {
            return NextResponse.json({ error: 'Data inválida' }, { status: 400 });
        }

        const parsedPeso = peso !== undefined && peso !== null && peso !== '' ? Number(peso) : null;
        if (parsedPeso !== null && (!Number.isFinite(parsedPeso) || parsedPeso < 0)) {
            return NextResponse.json({ error: 'Peso inválido' }, { status: 400 });
        }

        const assessment = await prisma.avaliacao.update({
            where: { id },
            data: {
                tipo: typeof tipo === 'string' && tipo.trim() ? tipo.trim() : 'mensal',
                data: parsedDate,
                peso: parsedPeso,
                observacoes: typeof observacoes === 'string' && observacoes.trim() ? observacoes.trim() : null,
                bioimpedancia: serializeJsonField(bioimpedancia),
                dobrasCutaneas: serializeJsonField(dobrasCutaneas),
                perimetros: serializeJsonField(perimetros),
            }
        });

        return NextResponse.json({
            ...assessment,
            bioimpedancia: parseJsonField(assessment.bioimpedancia),
            dobrasCutaneas: parseJsonField(assessment.dobrasCutaneas),
            perimetros: parseJsonField(assessment.perimetros),
        });
    } catch (error) {
        console.error('Error updating assessment:', error);
        return NextResponse.json({ error: 'Internal Error' }, { status: 500 });
    }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const session = await auth();
        if (!session?.user?.id || (session.user.role !== 'ADMIN' && session.user.role !== 'TREINADOR')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const existing = await prisma.avaliacao.findUnique({
            where: { id },
            select: { id: true, treinadorId: true },
        });
        if (!existing) {
            return NextResponse.json({ error: 'Avaliação não encontrada' }, { status: 404 });
        }
        if (session.user.role === 'TREINADOR' && existing.treinadorId !== session.user.id) {
            return NextResponse.json({ error: 'Sem permissão' }, { status: 403 });
        }

        await prisma.avaliacao.delete({
            where: { id }
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting assessment:', error);
        return NextResponse.json({ error: 'Internal Error' }, { status: 500 });
    }
}
