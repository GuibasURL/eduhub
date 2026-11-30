// Repositório: acesso à tabela de matrículas no Banco Acadêmico.
import { prisma } from './prisma';

export const matriculasRepositorio = {
  criar(dados: { alunoId: string; cursoId: string }) {
    return prisma.matricula.create({ data: dados });
  },

  buscarPorAlunoECurso(alunoId: string, cursoId: string) {
    return prisma.matricula.findUnique({
      where: { alunoId_cursoId: { alunoId, cursoId } },
    });
  },
};
