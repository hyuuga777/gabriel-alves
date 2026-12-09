'use server';

import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { Prisma, Role } from '@prisma/client';
import { revalidatePath } from 'next/cache';
import bcrypt from 'bcryptjs';
import { z } from 'zod';

const userFieldsSchema = z.object({
    name: z.string().trim().min(1, 'Informe o nome.').max(120, 'O nome deve ter até 120 caracteres.'),
    email: z.string().trim().email('Informe um e-mail válido.').max(254).transform((email) => email.toLowerCase()),
    role: z.enum(Role),
    telefone: z.string().trim().max(30, 'O telefone deve ter até 30 caracteres.').transform((telefone) => telefone || null),
});

const createUserSchema = userFieldsSchema.extend({
    password: z.string().min(1, 'Informe a senha.').max(128, 'A senha deve ter até 128 caracteres.'),
});

const updateUserSchema = userFieldsSchema.extend({
    password: z.string().max(128, 'A senha deve ter até 128 caracteres.'),
});

const userSelect = {
    id: true,
    name: true,
    email: true,
    role: true,
    avatar: true,
    telefone: true,
    createdAt: true,
} satisfies Prisma.UserSelect;

type UserListItem = Prisma.UserGetPayload<{ select: typeof userSelect }>;

export type UserActionResult =
    | { success: true }
    | { success: false; message: string };

async function isAdmin(): Promise<boolean> {
    const session = await auth();
    return session?.user?.role === 'ADMIN';
}

function validationMessage(error: z.ZodError): string {
    return error.issues[0]?.message ?? 'Dados de usuário inválidos.';
}

export async function getUsers(): Promise<UserListItem[]> {
    if (!(await isAdmin())) {
        throw new Error('Acesso não autorizado.');
    }

    return prisma.user.findMany({
        orderBy: { createdAt: 'desc' },
        select: userSelect,
    });
}

export async function createUser(formData: FormData): Promise<UserActionResult> {
    if (!(await isAdmin())) {
        return { success: false, message: 'Acesso não autorizado.' };
    }

    const parsed = createUserSchema.safeParse({
        name: formData.get('name'),
        email: formData.get('email'),
        password: formData.get('password'),
        role: formData.get('role'),
        telefone: formData.get('telefone') ?? '',
    });

    if (!parsed.success) {
        return { success: false, message: validationMessage(parsed.error) };
    }

    try {
        await prisma.user.create({
            data: {
                name: parsed.data.name,
                email: parsed.data.email,
                password: await bcrypt.hash(parsed.data.password, 10),
                role: parsed.data.role,
                telefone: parsed.data.telefone,
            },
        });
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
            return { success: false, message: 'E-mail já está sendo utilizado.' };
        }
        throw error;
    }

    revalidatePath('/admin/usuarios');
    return { success: true };
}

export async function updateUser(id: string, formData: FormData): Promise<UserActionResult> {
    if (!(await isAdmin())) {
        return { success: false, message: 'Acesso não autorizado.' };
    }

    if (!id.trim()) {
        return { success: false, message: 'Usuário inválido.' };
    }

    const parsed = updateUserSchema.safeParse({
        name: formData.get('name'),
        email: formData.get('email'),
        password: formData.get('password') ?? '',
        role: formData.get('role'),
        telefone: formData.get('telefone') ?? '',
    });

    if (!parsed.success) {
        return { success: false, message: validationMessage(parsed.error) };
    }

    const data: Prisma.UserUpdateInput = {
        name: parsed.data.name,
        email: parsed.data.email,
        role: parsed.data.role,
        telefone: parsed.data.telefone,
    };

    if (parsed.data.password) {
        data.password = await bcrypt.hash(parsed.data.password, 10);
    }

    try {
        await prisma.user.update({
            where: { id },
            data,
        });
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
            return { success: false, message: 'E-mail já está sendo utilizado.' };
        }
        throw error;
    }

    revalidatePath('/admin/usuarios');
    return { success: true };
}

export async function deleteUser(id: string): Promise<UserActionResult> {
    if (!(await isAdmin())) {
        return { success: false, message: 'Acesso não autorizado.' };
    }

    if (!id.trim()) {
        return { success: false, message: 'Usuário inválido.' };
    }

    await prisma.user.delete({
        where: { id },
    });

    revalidatePath('/admin/usuarios');
    return { success: true };
}
