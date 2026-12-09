import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

async function verifyStudentAccess(studentId: string, userId: string, role: string) {
    const student = await prisma.user.findUnique({
        where: { id: studentId },
        select: { id: true, role: true, treinadorId: true },
    });
    if (!student || student.role !== 'ALUNO') return null;
    if (role === 'TREINADOR' && student.treinadorId !== userId) return null;
    return student;
}

export async function GET(
    _req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();
        if (!session?.user?.id || (session.user.role !== 'ADMIN' && session.user.role !== 'TREINADOR')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const student = await verifyStudentAccess(id, session.user.id, session.user.role);
        if (!student) {
            return NextResponse.json({ error: 'Aluno não encontrado' }, { status: 404 });
        }

        const fotos = await prisma.fotoAvaliacao.findMany({
            where: { avaliacao: { alunoId: id } },
            include: {
                avaliacao: {
                    select: { data: true, peso: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });

        const formatted = fotos.map((f) => ({
            id: f.id,
            url: f.url,
            type: f.tipo,
            date: f.avaliacao.data.toISOString(),
            weight: f.avaliacao.peso ? `${f.avaliacao.peso} kg` : 'Sem peso',
        }));

        return NextResponse.json({ photos: formatted });
    } catch (error) {
        console.error('[ADMIN_USER_PHOTOS_GET]', error);
        return NextResponse.json({ error: 'Erro ao carregar fotos' }, { status: 500 });
    }
}

export async function POST(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();
        if (!session?.user?.id || (session.user.role !== 'ADMIN' && session.user.role !== 'TREINADOR')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const student = await verifyStudentAccess(id, session.user.id, session.user.role);
        if (!student) {
            return NextResponse.json({ error: 'Aluno não encontrado' }, { status: 404 });
        }

        const body = await req.json().catch(() => null);
        const url = typeof body?.url === 'string' ? body.url.trim() : '';
        const tipo = typeof body?.type === 'string' && body.type.trim() ? body.type.trim() : 'Frente';

        if (!url) {
            return NextResponse.json({ error: 'Imagem inválida' }, { status: 400 });
        }

        // Vincula à avaliação mais recente ou cria uma avaliação de registro fotográfico
        let avaliacao = await prisma.avaliacao.findFirst({
            where: { alunoId: id },
            orderBy: { data: 'desc' },
            select: { id: true, data: true, peso: true },
        });

        if (!avaliacao) {
            avaliacao = await prisma.avaliacao.create({
                data: {
                    alunoId: id,
                    treinadorId: session.user.id,
                    tipo: 'registro_fotografico',
                    data: new Date(),
                },
                select: { id: true, data: true, peso: true },
            });
        }

        const foto = await prisma.fotoAvaliacao.create({
            data: {
                avaliacaoId: avaliacao.id,
                url,
                tipo,
            },
        });

        return NextResponse.json({
            photo: {
                id: foto.id,
                url: foto.url,
                type: foto.tipo,
                date: avaliacao.data.toISOString(),
                weight: avaliacao.peso ? `${avaliacao.peso} kg` : 'Sem peso',
            },
        });
    } catch (error) {
        console.error('[ADMIN_USER_PHOTOS_POST]', error);
        return NextResponse.json({ error: 'Erro ao salvar foto' }, { status: 500 });
    }
}

export async function DELETE(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();
        if (!session?.user?.id || (session.user.role !== 'ADMIN' && session.user.role !== 'TREINADOR')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const student = await verifyStudentAccess(id, session.user.id, session.user.role);
        if (!student) {
            return NextResponse.json({ error: 'Aluno não encontrado' }, { status: 404 });
        }

        const { searchParams } = new URL(req.url);
        const photoId = searchParams.get('photoId');
        if (!photoId) {
            return NextResponse.json({ error: 'photoId obrigatório' }, { status: 400 });
        }

        const existing = await prisma.fotoAvaliacao.findFirst({
            where: { id: photoId, avaliacao: { alunoId: id } },
        });
        if (!existing) {
            return NextResponse.json({ error: 'Foto não encontrada' }, { status: 404 });
        }

        await prisma.fotoAvaliacao.delete({ where: { id: photoId } });
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('[ADMIN_USER_PHOTOS_DELETE]', error);
        return NextResponse.json({ error: 'Erro ao excluir foto' }, { status: 500 });
    }
}
