// Serviço de Cursos (componente do C4): regras de cursos, aulas, alunos e matrículas.
// RF01 cadastrar curso · RF02 cadastrar aula · RF03 cadastrar aluno · RF04 matricular
import { alunosRepositorio } from '../repositorio/alunos.repositorio';
import { cursosRepositorio } from '../repositorio/cursos.repositorio';
import { matriculasRepositorio } from '../repositorio/matriculas.repositorio';
import { ErroNegocio } from './erros';

export const cursosServico = {
  // RF01
  criarCurso(dados: { titulo: string; descricao: string; instrutor: string; cargaHoraria?: number }) {
    return cursosRepositorio.criar(dados);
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

  // RF02: a aula precisa de um curso existente; se a ordem não vier, vai para o final
  async criarAula(cursoId: string, dados: { titulo: string; ordem?: number }) {
    if (!(await cursosRepositorio.existe(cursoId))) {
      throw new ErroNegocio(404, 'CURSO_NAO_ENCONTRADO', `Curso ${cursoId} não encontrado.`);
    }
    const ordem = dados.ordem ?? (await cursosRepositorio.maiorOrdemDeAula(cursoId)) + 1;
    return cursosRepositorio.criarAula({ cursoId, titulo: dados.titulo, ordem });
  },

  // RF03: o e-mail é único, pois é o destinatário do certificado
  async criarAluno(dados: { nome: string; email: string }) {
    if (await alunosRepositorio.buscarPorEmail(dados.email)) {
      throw new ErroNegocio(409, 'EMAIL_JA_CADASTRADO', `Já existe aluno com o e-mail ${dados.email}.`);
    }
    return alunosRepositorio.criar(dados);
  },

  listarAlunos() {
    return alunosRepositorio.listar();
  },

  // RF04 + RN05: aluno e curso precisam existir e a matrícula é única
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
