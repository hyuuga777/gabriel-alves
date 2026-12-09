import { auth } from "@/lib/auth.config";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

export async function GET() {
    try {
        const session = await auth();
        if (!session?.user?.id || session.user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const users = await prisma.user.findMany({
            where: {
                role: 'ALUNO',
                treinadorId: session.user.id
            },
            include: {
                atribuicoes: {
                    where: { ativo: true },
                    include: { treino: true },
                    take: 1
                },
                assinaturas: {
                    select: { 
                        status: true,
                        dataFim: true,
                        plano: { select: { nome: true } }
                    }
                },
                treinoLogs: {
                    where: {
                        createdAt: {
                            gte: new Date(new Date().setDate(new Date().getDate() - 7))
                        }
                    },
                    select: { createdAt: true }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        return NextResponse.json(users.map(user => ({
            ...user,
            assinatura: user.assinaturas[0] ?? null
        })));
    } catch (error) {
        console.error("[ADMIN_USERS_GET]", error);
        return NextResponse.json({ error: "Não foi possível carregar os alunos." }, { status: 500 });
    }
}

export async function POST(req: Request) {
    let requestBody: unknown;
    try {
        requestBody = await req.json();
    } catch {
        return NextResponse.json({ error: "Corpo da requisição inválido." }, { status: 400 });
    }

    try {
        const session = await auth();
        if (!session?.user?.id || session.user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        if (!requestBody || typeof requestBody !== "object") {
            return NextResponse.json({ error: "Corpo da requisição inválido." }, { status: 400 });
        }

        const { name, email, password, telefone, planoId } = requestBody as Record<string, unknown>;

        if (
            typeof name !== "string" || !name.trim() ||
            typeof email !== "string" || !email.trim() ||
            typeof password !== "string" || !password
        ) {
            return NextResponse.json({ error: "Campos obrigatórios ausentes" }, { status: 400 });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const normalizedName = name.trim();
        const normalizedTelefone = typeof telefone === "string" && telefone.trim() ? telefone.trim() : null;
        const normalizedPlanoId = typeof planoId === "string" && planoId.trim() ? planoId : null;

        const existingUser = await prisma.user.findUnique({
            where: { email: normalizedEmail }
        });

        if (existingUser) {
            return NextResponse.json({ error: "E-mail já está sendo utilizado" }, { status: 409 });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        let dataFim = null;
        if (normalizedPlanoId) {
            const plano = await prisma.plano.findUnique({
                where: { id: normalizedPlanoId }
            });

            if (!plano) {
                return NextResponse.json({ error: "Plano selecionado não encontrado." }, { status: 400 });
            }

            const intervalMonths: Record<string, number> = {
                mensal: 1,
                trimestral: 3,
                semestral: 6,
                anual: 12
            };
            const months = intervalMonths[plano.intervalo.toLowerCase()] ?? 1;
            dataFim = new Date();
            dataFim.setMonth(dataFim.getMonth() + months);
        }

        const defaultDate = new Date();

        const user = await prisma.user.create({
            data: {
                name: normalizedName,
                email: normalizedEmail,
                password: hashedPassword,
                role: 'ALUNO',
                telefone: normalizedTelefone,
                treinadorId: session.user.id,
                alunoProfile: {
                    create: {
                        dataNascimento: defaultDate,
                        genero: 'Não informado',
                        altura: 0,
                        pesoInicial: 0,
                        nivelAtividade: 'Iniciante',
                        objetivos: "[]",
                    }
                },
                assinaturas: normalizedPlanoId ? {
                    create: {
                        planoId: normalizedPlanoId,
                        status: 'ATIVA',
                        dataInicio: new Date(),
                        dataFim,
                        treinadorId: session.user.id
                    }
                } : undefined
            }
        });

        return NextResponse.json(user, { status: 201 });
    } catch (error) {
        console.error("[ADMIN_USERS_POST]", error);

        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
            return NextResponse.json({ error: "E-mail já está sendo utilizado" }, { status: 409 });
        }

        return NextResponse.json({ error: "Não foi possível cadastrar o aluno." }, { status: 500 });
    }
}
