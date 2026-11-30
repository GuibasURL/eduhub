// acesso às aulas concluídas (progresso)
import { prisma } from './prisma';

export const progressoRepositorio = {
  // matrícula junto com o curso e o total de aulas dele
  buscarMatricula(id: string) {
    return prisma.matricula.findUnique({
      where: { id },
      include: {
        aluno: true,
        curso: { include: { _count: { select: { aulas: true } } } },
      },
    });
  },

  buscarAula(id: string) {
    return prisma.aula.findUnique({ where: { id } });
  },

  jaConcluiu(matriculaId: string, aulaId: string) {
    return prisma.aulaConcluida.findUnique({
      where: { matriculaId_aulaId: { matriculaId, aulaId } },
    });
  },

  registrarConclusao(matriculaId: string, aulaId: string) {
    return prisma.aulaConcluida.create({ data: { matriculaId, aulaId } });
  },

  contarConcluidas(matriculaId: string) {
    return prisma.aulaConcluida.count({ where: { matriculaId } });
  },

  // todas as matrículas do aluno, com total de aulas e quantas ele já fez
  matriculasDoAluno(alunoId: string) {
    return prisma.matricula.findMany({
      where: { alunoId },
      orderBy: { criadoEm: 'asc' },
      include: {
        curso: { include: { _count: { select: { aulas: true } } } },
        _count: { select: { aulasConcluidas: true } },
      },
    });
  },
};
