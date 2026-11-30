// Repositório: acesso à tabela de alunos no Banco Acadêmico.
import { prisma } from './prisma';

export const alunosRepositorio = {
  criar(dados: { nome: string; email: string }) {
    return prisma.aluno.create({ data: dados });
  },

  listar() {
    return prisma.aluno.findMany({ orderBy: { criadoEm: 'asc' } });
  },

  buscarPorId(id: string) {
    return prisma.aluno.findUnique({ where: { id } });
  },

  buscarPorEmail(email: string) {
    return prisma.aluno.findUnique({ where: { email } });
  },
};
