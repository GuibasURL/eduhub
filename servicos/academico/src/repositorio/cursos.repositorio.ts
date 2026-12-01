// acesso às tabelas de cursos e aulas
import { prisma } from './prisma';

type DadosCurso = { titulo?: string; descricao?: string; cargaHoraria?: number };
type DadosAula = { titulo?: string; ordem?: number };

export const cursosRepositorio = {
  criar(dados: { instrutorId: string; titulo: string; descricao: string; cargaHoraria?: number }) {
    return prisma.curso.create({ data: dados });
  },

  listar() {
    return prisma.curso.findMany({ orderBy: { criadoEm: 'asc' }, include: { aulas: { orderBy: { ordem: 'asc' } } } });
  },

  // curso com as aulas em ordem
  buscarComAulas(id: string) {
    return prisma.curso.findUnique({
      where: { id },
      include: { aulas: { orderBy: { ordem: 'asc' } } },
    });
  },

  buscarPorId(id: string) {
    return prisma.curso.findUnique({ where: { id } });
  },

  existe(id: string) {
    return prisma.curso.findUnique({ where: { id }, select: { id: true } });
  },

  atualizar(id: string, dados: DadosCurso) {
    return prisma.curso.update({ where: { id }, data: dados });
  },

  // RN14: algum aluno já fez todas as aulas desse curso?
  async alguemConcluiu(cursoId: string) {
    const totalAulas = await prisma.aula.count({ where: { cursoId } });
    if (totalAulas === 0) return false;

    const matriculas = await prisma.matricula.findMany({
      where: { cursoId },
      select: { _count: { select: { aulasConcluidas: true } } },
    });
    return matriculas.some((m) => m._count.aulasConcluidas >= totalAulas);
  },

  // maior ordem usada no curso, pra numerar a próxima aula
  async maiorOrdemDeAula(cursoId: string) {
    const r = await prisma.aula.aggregate({ where: { cursoId }, _max: { ordem: true } });
    return r._max.ordem ?? 0;
  },

  criarAula(dados: { cursoId: string; titulo: string; ordem: number }) {
    return prisma.aula.create({ data: dados });
  },

  buscarAula(id: string) {
    return prisma.aula.findUnique({ where: { id } });
  },

  atualizarAula(id: string, dados: DadosAula) {
    return prisma.aula.update({ where: { id }, data: dados });
  },
};
