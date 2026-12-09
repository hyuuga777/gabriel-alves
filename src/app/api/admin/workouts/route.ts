import { auth } from "@/lib/auth.config";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const session = await auth();
        if (!session?.user?.id || (session.user.role !== 'ADMIN' && session.user.role !== 'TREINADOR')) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        let body: unknown;
        try {
            body = await req.json();
        } catch {
            return new NextResponse("Corpo da requisição inválido", { status: 400 });
        }

        if (!body || typeof body !== "object") {
            return new NextResponse("Corpo da requisição inválido", { status: 400 });
        }

        const { nome, descricao, tipo, exercises, alunoId } = body as Record<string, unknown>;

        if (typeof nome !== "string" || !nome.trim()) {
            return new NextResponse("Nome é obrigatório", { status: 400 });
        }
        if (!Array.isArray(exercises) || exercises.length === 0) {
            return new NextResponse("Pelo menos um exercício é obrigatório", { status: 400 });
        }

        const normalizedExercises = exercises.map((exercise, index) => {
            if (!exercise || typeof exercise !== "object") return null;

            const item = exercise as Record<string, unknown>;
            const series = Number(item.series || "3");
            const descanso = Number(item.descanso || "60");
            const repeticoes = typeof item.repeticoes === "string" && item.repeticoes.trim()
                ? item.repeticoes.trim()
                : "10";

            if (
                typeof item.exercicioId !== "string" || !item.exercicioId ||
                !Number.isInteger(series) || series < 1 ||
                !Number.isInteger(descanso) || descanso < 0
            ) {
                return null;
            }

            return {
                exercicioId: item.exercicioId,
                series,
                repeticoes,
                descanso,
                ordem: index,
                observacoes: typeof item.observacoes === "string" ? item.observacoes : undefined
            };
        });

        const validExercises = normalizedExercises.filter(
            (exercise): exercise is NonNullable<typeof exercise> => exercise !== null
        );
        if (validExercises.length !== exercises.length) {
            return new NextResponse("Dados de exercício inválidos", { status: 400 });
        }

        const workout = await prisma.treino.create({
            data: {
                nome: nome.trim(),
                descricao: typeof descricao === "string" && descricao.trim() ? descricao.trim() : null,
                tipo: typeof tipo === "string" && tipo.trim() ? tipo.trim() : "Geral",
                treinadorId: session.user.id,
                exercicios: {
                    create: validExercises
                },
                ...(typeof alunoId === "string" && alunoId !== "default" ? {
                    atribuicoes: {
                        create: {
                            alunoId,
                            diasSemana: JSON.stringify([1, 2, 3, 4, 5]),
                            ativo: true
                        }
                    }
                } : {})
            },
            include: {
                exercicios: true,
                atribuicoes: true
            }
        });

        return NextResponse.json(workout, { status: 201 });

    } catch (error) {
        console.error("[ADMIN_WORKOUTS_POST]", error);
        return new NextResponse("Não foi possível salvar o treino.", { status: 500 });
    }
}

export async function GET() {
    try {
        const session = await auth();
        if (!session?.user?.id || (session.user.role !== 'ADMIN' && session.user.role !== 'TREINADOR')) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const workouts = await prisma.treino.findMany({
            where: {
                treinadorId: session.user.id
            },
            include: {
                exercicios: true,
                atribuicoes: {
                    include: {
                        aluno: {
                            select: {
                                name: true
                            }
                        }
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        // Format for the UI
        const formattedWorkouts = workouts.map(w => ({
            id: w.id,
            titulo: w.nome,
            tipo: w.tipo,
            aluno: w.atribuicoes.length > 0 ? w.atribuicoes[0].aluno.name : 'Vários / Geral',
            exercicios: w.exercicios.length,
            criadoEm: new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }).format(w.createdAt)
        }));

        return NextResponse.json(formattedWorkouts);

    } catch (error) {
        console.error("[ADMIN_WORKOUTS_GET]", error);
        return new NextResponse("Não foi possível carregar os treinos.", { status: 500 });
    }
}
