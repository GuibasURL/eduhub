// regras de feedback dos cursos (RF07, RF08)
import { alunosRepositorio } from '../repositorio/alunos.repositorio';
import { cursosRepositorio } from '../repositorio/cursos.repositorio';
import { feedbackRepositorio } from '../repositorio/feedback.repositorio';
import { matriculasRepositorio } from '../repositorio/matriculas.repositorio';
import { ErroNegocio } from './erros';

export const feedbackServico = {
 
  async criar(cursoId: string, dados: { alunoId: string; nota: number; comentario: string }) {
    if (!(await cursosRepositorio.existe(cursoId))) {
      throw new ErroNegocio(404, 'CURSO_NAO_ENCONTRADO', `Curso ${cursoId} não encontrado.`);
    }

    const aluno = await alunosRepositorio.buscarPorId(dados.alunoId);
    if (!aluno) {
      throw new ErroNegocio(404, 'ALUNO_NAO_ENCONTRADO', `Aluno ${dados.alunoId} não encontrado.`);
    }

    const matricula = await matriculasRepositorio.buscarPorAlunoECurso(dados.alunoId, cursoId);
    if (!matricula) {
      throw new ErroNegocio(403, 'ALUNO_NAO_MATRICULADO', 'Apenas alunos matriculados podem avaliar este curso (RN06).');
    }

    const feedback = await feedbackRepositorio.criar({
      matriculaId: matricula.id,
      nota: dados.nota,
      comentario: dados.comentario,
    });

    return {
      id: feedback.id,
      matriculaId: feedback.matriculaId,
      alunoId: aluno.id,
      alunoNome: aluno.nome,
      nota: feedback.nota,
      comentario: feedback.comentario,
      criadoEm: feedback.criadoEm,
    };
  },

  
  async listarPorCurso(cursoId: string) {
    if (!(await cursosRepositorio.existe(cursoId))) {
      throw new ErroNegocio(404, 'CURSO_NAO_ENCONTRADO', `Curso ${cursoId} não encontrado.`);
    }

    const feedbacks = await feedbackRepositorio.listarPorCurso(cursoId);

    return feedbacks.map((f) => ({
      id: f.id,
      matriculaId: f.matriculaId,
      alunoId: f.matricula.aluno.id,
      alunoNome: f.matricula.aluno.nome,
      nota: f.nota,
      comentario: f.comentario,
      criadoEm: f.criadoEm,
    }));
  },
};
