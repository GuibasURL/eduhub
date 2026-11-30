// acesso à tabela de matrículas
import { prisma } from './prisma';

export const matriculasRepositorio = {
  criar(dados: { alunoId: string; cursoId: string }) {
    return prisma.matricula.create({ data: dados });
  },

  buscarPorId(id: string) {
    return prisma.matricula.findUnique({ where: { id } });
  },

  salvarCodigoCertificado(id: string, codigo: string) {
    return prisma.matricula.update({ where: { id }, data: { codigoCertificado: codigo } });
  },

  buscarPorAlunoECurso(alunoId: string, cursoId: string) {
    return prisma.matricula.findUnique({
      where: { alunoId_cursoId: { alunoId, cursoId } },
    });
  },
};
