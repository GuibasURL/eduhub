// acesso à tabela de feedbacks
import { prisma } from './prisma';

export const feedbackRepositorio = {
  criar(dados: { matriculaId: string; nota: number; comentario: string }) {
    return prisma.feedback.create({ data: dados });
  },

  // feedbacks do curso com dados do aluno via matrícula
  listarPorCurso(cursoId: string) {
    return prisma.feedback.findMany({
      where: { matricula: { cursoId } },
      orderBy: { criadoEm: 'desc' },
      include: {
        matricula: {
          select: {
            aluno: {
              select: { id: true, nome: true },
            },
          },
        },
      },
    });
  },
};
