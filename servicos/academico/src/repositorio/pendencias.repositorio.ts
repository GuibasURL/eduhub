// acesso à tabela de pendências
import { Prisma, TipoPendencia } from '../generated/prisma/client';
import { prisma } from './prisma';

export const pendenciasRepositorio = {
  criar(tipo: TipoPendencia, payload: unknown, erro: string) {
    return prisma.pendencia.create({
      data: { tipo, payload: payload as Prisma.InputJsonValue, ultimoErro: erro },
    });
  },

  listarPendentes() {
    return prisma.pendencia.findMany({ where: { status: 'PENDENTE' }, orderBy: { criadoEm: 'asc' } });
  },

  listarTodas() {
    return prisma.pendencia.findMany({ orderBy: { criadoEm: 'desc' } });
  },

  marcarConcluida(id: string) {
    return prisma.pendencia.update({
      where: { id },
      data: { status: 'CONCLUIDA', tentativas: { increment: 1 }, ultimoErro: null },
    });
  },

  registrarFalha(id: string, erro: string) {
    return prisma.pendencia.update({
      where: { id },
      data: { tentativas: { increment: 1 }, ultimoErro: erro },
    });
  },
};
