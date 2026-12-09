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

function formatAssessment<T extends { bioimpedancia: string | null; dobrasCutaneas: string | null; perimetros: string | null }>(item: T) {
    return {
        ...item,
        bioimpedancia: parseJsonField(item.bioimpedancia),
        dobrasCutaneas: parseJsonField(item.dobrasCutaneas),
        perimetros: parseJsonField(item.perimetros),
    };
}

export async function GET(req: Request) {
    try {
        const session = await auth();
        if (!session?.user?.id || (session.user.role !== 'ADMIN' && session.user.role !== 'TREINADOR')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const alunoId = searchParams.get('alunoId');

        const where: Record<string, unknown> = {};
        if (alunoId) where.alunoId = alunoId;
        if (session.user.role === 'TREINADOR') where.treinadorId = session.user.id;

        const assessments = await prisma.avaliacao.findMany({
            where: Object.keys(where).length > 0 ? where : undefined,
            include: {
                aluno: {
                    select: { id: true, name: true, email: true }
                }
            },
            orderBy: { data: 'desc' }
        });

        return NextResponse.json(assessments.map(formatAssessment));
    } catch (error) {
        console.error('Error fetching assessments:', error);
        return NextResponse.json({ error: 'Internal Error' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await auth();
        if (!session?.user?.id || (session.user.role !== 'ADMIN' && session.user.role !== 'TREINADOR')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json().catch(() => null);
        if (!body || typeof body !== 'object') {
            return NextResponse.json({ error: 'Corpo da requisição inválido' }, { status: 400 });
        }

        const { alunoId, tipo, data, peso, observacoes, bioimpedancia, dobrasCutaneas, perimetros } = body as Record<string, unknown>;

        if (typeof alunoId !== 'string' || !alunoId.trim()) {
            return NextResponse.json({ error: 'Aluno é obrigatório' }, { status: 400 });
        }
        if (typeof tipo !== 'string' || !tipo.trim()) {
            return NextResponse.json({ error: 'Tipo de avaliação é obrigatório' }, { status: 400 });
        }

        const parsedDate = data ? new Date(String(data)) : new Date();
        if (Number.isNaN(parsedDate.getTime())) {
            return NextResponse.json({ error: 'Data inválida' }, { status: 400 });
        }

        const student = await prisma.user.findUnique({
            where: { id: alunoId },
            select: { id: true, role: true, treinadorId: true },
        });
        if (!student || student.role !== 'ALUNO') {
            return NextResponse.json({ error: 'Aluno não encontrado' }, { status: 404 });
        }
        if (session.user.role === 'TREINADOR' && student.treinadorId !== session.user.id) {
            return NextResponse.json({ error: 'Sem permissão para este aluno' }, { status: 403 });
        }

        const parsedPeso = peso !== undefined && peso !== null && peso !== '' ? Number(peso) : null;
        if (parsedPeso !== null && (!Number.isFinite(parsedPeso) || parsedPeso < 0)) {
            return NextResponse.json({ error: 'Peso inválido' }, { status: 400 });
        }

        const assessment = await prisma.avaliacao.create({
            data: {
                alunoId,
                treinadorId: session.user.id,
                tipo: tipo.trim(),
                data: parsedDate,
                peso: parsedPeso,
                observacoes: typeof observacoes === 'string' && observacoes.trim() ? observacoes.trim() : null,
                bioimpedancia: serializeJsonField(bioimpedancia),
                dobrasCutaneas: serializeJsonField(dobrasCutaneas),
                perimetros: serializeJsonField(perimetros),
            }
        });

        return NextResponse.json(formatAssessment(assessment));
    } catch (error) {
        console.error('Error creating assessment:', error);
        return NextResponse.json({ error: 'Internal Error' }, { status: 500 });
    }
}
