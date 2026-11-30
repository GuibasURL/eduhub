// acesso à tabela de instrutores
import { prisma } from './prisma';

export const instrutoresRepositorio = {
  criar(dados: { nome: string; email: string }) {
    return prisma.instrutor.create({ data: dados });
  },

  listar() {
    return prisma.instrutor.findMany({ orderBy: { criadoEm: 'asc' } });
  },

  buscarPorId(id: string) {
    return prisma.instrutor.findUnique({ where: { id } });
  },

  buscarPorEmail(email: string) {
    return prisma.instrutor.findUnique({ where: { email } });
  },
};
