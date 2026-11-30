// Repositório: acesso às tabelas de cursos e aulas no Banco Acadêmico.
import { prisma } from './prisma';

export const cursosRepositorio = {
  criar(dados: { titulo: string; descricao: string; instrutor: string; cargaHoraria?: number }) {
    return prisma.curso.create({ data: dados });
  },

  listar() {
    return prisma.curso.findMany({ orderBy: { criadoEm: 'asc' } });
  },

  // Curso com as aulas em ordem
  buscarComAulas(id: string) {
    return prisma.curso.findUnique({
      where: { id },
      include: { aulas: { orderBy: { ordem: 'asc' } } },
    });
  },

  existe(id: string) {
    return prisma.curso.findUnique({ where: { id }, select: { id: true } });
  },

  // Maior "ordem" já usada no curso (para numerar a próxima aula)
  async maiorOrdemDeAula(cursoId: string) {
    const r = await prisma.aula.aggregate({ where: { cursoId }, _max: { ordem: true } });
    return r._max.ordem ?? 0;
  },

  criarAula(dados: { cursoId: string; titulo: string; ordem: number }) {
    return prisma.aula.create({ data: dados });
  },
};
