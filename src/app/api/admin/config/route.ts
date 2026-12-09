import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

interface AdminPreferences {
    language: string;
    notifications: boolean;
}

function parsePreferences(anotacoes: string | null): AdminPreferences {
    if (!anotacoes) return { language: 'pt-BR', notifications: true };
    try {
        const parsed = JSON.parse(anotacoes);
        return {
            language: typeof parsed?.language === 'string' ? parsed.language : 'pt-BR',
            notifications: typeof parsed?.notifications === 'boolean' ? parsed.notifications : true,
        };
    } catch {
        return { language: 'pt-BR', notifications: true };
    }
}

export async function GET() {
    try {
        const session = await auth();
        if (!session?.user?.id || (session.user.role !== 'ADMIN' && session.user.role !== 'TREINADOR')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: { id: true, name: true, email: true, anotacoes: true },
        });

        if (!user) {
            return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 });
        }

        const prefs = parsePreferences(user.anotacoes);
        return NextResponse.json({
            name: user.name,
            email: user.email || '',
            language: prefs.language,
            notifications: prefs.notifications,
        });
    } catch (error) {
        console.error('[ADMIN_CONFIG_GET]', error);
        return NextResponse.json({ error: 'Erro ao carregar configurações' }, { status: 500 });
    }
}

export async function PUT(req: Request) {
    try {
        const session = await auth();
        if (!session?.user?.id || (session.user.role !== 'ADMIN' && session.user.role !== 'TREINADOR')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json().catch(() => null);
        if (!body || typeof body !== 'object') {
            return NextResponse.json({ error: 'Corpo da requisição inválido' }, { status: 400 });
        }

        const { name, email, language, notifications, currentPassword, newPassword } = body as Record<string, unknown>;

        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: { id: true, email: true, password: true },
        });
        if (!user) {
            return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 });
        }

        const updateData: Record<string, unknown> = {};

        if (typeof name === 'string') {
            if (!name.trim()) {
                return NextResponse.json({ error: 'Nome é obrigatório' }, { status: 400 });
            }
            updateData.name = name.trim();
        }

        if (typeof email === 'string') {
            const normalizedEmail = email.trim().toLowerCase();
            if (!normalizedEmail || !normalizedEmail.includes('@')) {
                return NextResponse.json({ error: 'E-mail inválido' }, { status: 400 });
            }
            if (normalizedEmail !== (user.email || '').toLowerCase()) {
                const duplicate = await prisma.user.findUnique({ where: { email: normalizedEmail } });
                if (duplicate && duplicate.id !== user.id) {
                    return NextResponse.json({ error: 'E-mail já está em uso' }, { status: 409 });
                }
            }
            updateData.email = normalizedEmail;
        }

        if (typeof language === 'string' || typeof notifications === 'boolean') {
            updateData.anotacoes = JSON.stringify({
                language: typeof language === 'string' ? language : 'pt-BR',
                notifications: typeof notifications === 'boolean' ? notifications : true,
            });
        }

        if (typeof newPassword === 'string' && newPassword.length > 0) {
            if (newPassword.length < 6) {
                return NextResponse.json({ error: 'A nova senha deve ter no mínimo 6 caracteres' }, { status: 400 });
            }
            if (user.password) {
                if (typeof currentPassword !== 'string' || !currentPassword) {
                    return NextResponse.json({ error: 'Informe a senha atual' }, { status: 400 });
                }
                const valid = await bcrypt.compare(currentPassword, user.password);
                if (!valid) {
                    return NextResponse.json({ error: 'Senha atual incorreta' }, { status: 400 });
                }
            }
            updateData.password = await bcrypt.hash(newPassword, 10);
        }

        const updated = await prisma.user.update({
            where: { id: user.id },
            data: updateData,
            select: { name: true, email: true, anotacoes: true },
        });

        const prefs = parsePreferences(updated.anotacoes);
        return NextResponse.json({
            name: updated.name,
            email: updated.email || '',
            language: prefs.language,
            notifications: prefs.notifications,
        });
    } catch (error) {
        console.error('[ADMIN_CONFIG_PUT]', error);
        return NextResponse.json({ error: 'Erro ao salvar configurações' }, { status: 500 });
    }
}
