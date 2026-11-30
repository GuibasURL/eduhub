// regras de instrutores, cursos, aulas, alunos e matrículas
import { alunosRepositorio } from '../repositorio/alunos.repositorio';
import { cursosRepositorio } from '../repositorio/cursos.repositorio';
import { instrutoresRepositorio } from '../repositorio/instrutores.repositorio';
import { matriculasRepositorio } from '../repositorio/matriculas.repositorio';
import { ErroNegocio } from './erros';

// só o dono mexe no curso, e só enquanto nenhum aluno terminou (RN14)
async function verificarPodeAlterar(cursoId: string, instrutorId: string) {
  const curso = await cursosRepositorio.buscarPorId(cursoId);
  if (!curso) {
    throw new ErroNegocio(404, 'CURSO_NAO_ENCONTRADO', `Curso ${cursoId} não encontrado.`);
  }
  if (curso.instrutorId !== instrutorId) {
    throw new ErroNegocio(403, 'INSTRUTOR_NAO_E_DONO', 'Só o instrutor que criou o curso pode alterá-lo.');
  }
  if (await cursosRepositorio.alguemConcluiu(cursoId)) {
    throw new ErroNegocio(
      409,
      'CURSO_JA_CONCLUIDO_POR_ALUNO',
      'Algum aluno já concluiu este curso, então ele e as aulas não podem mais ser alterados (RN14).'
    );
  }
}

export const cursosServico = {
  async criarInstrutor(dados: { nome: string; email: string }) {
    if (await instrutoresRepositorio.buscarPorEmail(dados.email)) {
      throw new ErroNegocio(409, 'EMAIL_JA_CADASTRADO', `Já existe instrutor com o e-mail ${dados.email}.`);
    }
    return instrutoresRepositorio.criar(dados);
  },

  listarInstrutores() {
    return instrutoresRepositorio.listar();
  },

  // RF01: o curso pertence a um instrutor
  async criarCurso(dados: { instrutorId: string; titulo: string; descricao: string; cargaHoraria?: number }) {
    if (!(await instrutoresRepositorio.buscarPorId(dados.instrutorId))) {
      throw new ErroNegocio(404, 'INSTRUTOR_NAO_ENCONTRADO', `Instrutor ${dados.instrutorId} não encontrado.`);
    }
    return cursosRepositorio.criar(dados);
  },

  // RN14
  async editarCurso(
    cursoId: string,
    dados: { instrutorId: string; titulo?: string; descricao?: string; cargaHoraria?: number }
  ) {
    const { instrutorId, ...alteracoes } = dados;
    await verificarPodeAlterar(cursoId, instrutorId);
    return cursosRepositorio.atualizar(cursoId, alteracoes);
  },

  listarCursos() {
    return cursosRepositorio.listar();
  },

  async buscarCurso(id: string) {
    const curso = await cursosRepositorio.buscarComAulas(id);
    if (!curso) {
      throw new ErroNegocio(404, 'CURSO_NAO_ENCONTRADO', `Curso ${id} não encontrado.`);
    }
    return curso;
  },

  // RF02 + RN14: aula nova mudaria o % de quem já terminou
  async criarAula(cursoId: string, dados: { instrutorId: string; titulo: string; ordem?: number }) {
    await verificarPodeAlterar(cursoId, dados.instrutorId);
    const ordem = dados.ordem ?? (await cursosRepositorio.maiorOrdemDeAula(cursoId)) + 1;
    return cursosRepositorio.criarAula({ cursoId, titulo: dados.titulo, ordem });
  },

  // RN14
  async editarAula(
    cursoId: string,
    aulaId: string,
    dados: { instrutorId: string; titulo?: string; ordem?: number }
  ) {
    const { instrutorId, ...alteracoes } = dados;
    await verificarPodeAlterar(cursoId, instrutorId);
    const aula = await cursosRepositorio.buscarAula(aulaId);
    if (!aula || aula.cursoId !== cursoId) {
      throw new ErroNegocio(404, 'AULA_NAO_ENCONTRADA', `Aula ${aulaId} não encontrada neste curso.`);
    }
    return cursosRepositorio.atualizarAula(aulaId, alteracoes);
  },

  // RF03: e-mail não pode repetir
  async criarAluno(dados: { nome: string; email: string }) {
    if (await alunosRepositorio.buscarPorEmail(dados.email)) {
      throw new ErroNegocio(409, 'EMAIL_JA_CADASTRADO', `Já existe aluno com o e-mail ${dados.email}.`);
    }
    return alunosRepositorio.criar(dados);
  },

  listarAlunos() {
    return alunosRepositorio.listar();
  },

  // RF04 + RN05: sem matrícula repetida
  async matricular(dados: { alunoId: string; cursoId: string }) {
    if (!(await alunosRepositorio.buscarPorId(dados.alunoId))) {
      throw new ErroNegocio(404, 'ALUNO_NAO_ENCONTRADO', `Aluno ${dados.alunoId} não encontrado.`);
    }
    if (!(await cursosRepositorio.existe(dados.cursoId))) {
      throw new ErroNegocio(404, 'CURSO_NAO_ENCONTRADO', `Curso ${dados.cursoId} não encontrado.`);
    }
    if (await matriculasRepositorio.buscarPorAlunoECurso(dados.alunoId, dados.cursoId)) {
      throw new ErroNegocio(409, 'MATRICULA_DUPLICADA', 'O aluno já está matriculado neste curso (RN05).');
    }
    return matriculasRepositorio.criar(dados);
  },
};
