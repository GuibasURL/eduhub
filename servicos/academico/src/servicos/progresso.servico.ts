// concluir aula (RF05) e consultar progresso (RF06)
import { emitirCertificado } from '../clientes/certificados.cliente';
import { adicionarPontos } from '../clientes/ranking.cliente';
import { env } from '../config/env';
import { alunosRepositorio } from '../repositorio/alunos.repositorio';
import { matriculasRepositorio } from '../repositorio/matriculas.repositorio';
import { progressoRepositorio } from '../repositorio/progresso.repositorio';
import { ErroNegocio } from './erros';

// RN04: % = aulas concluídas / total de aulas do curso
function calcularPercentual(concluidas: number, total: number) {
  if (total === 0) return 0;
  return Math.round((concluidas / total) * 100);
}

export const progressoServico = {
  async concluirAula(matriculaId: string, aulaId: string) {
    // RN06: só conclui aula quem está matriculado
    const matricula = await progressoRepositorio.buscarMatricula(matriculaId);
    if (!matricula) {
      throw new ErroNegocio(404, 'MATRICULA_NAO_ENCONTRADA', `Matrícula ${matriculaId} não encontrada.`);
    }

    // a aula tem que ser do curso da matrícula
    const aula = await progressoRepositorio.buscarAula(aulaId);
    if (!aula || aula.cursoId !== matricula.cursoId) {
      throw new ErroNegocio(404, 'AULA_NAO_ENCONTRADA', `Aula ${aulaId} não encontrada neste curso.`);
    }

    if (await progressoRepositorio.jaConcluiu(matriculaId, aulaId)) {
      throw new ErroNegocio(409, 'AULA_JA_CONCLUIDA', 'Essa aula já foi concluída nessa matrícula.');
    }

    // RN08: salva o progresso primeiro, antes de chamar qualquer outro serviço
    await progressoRepositorio.registrarConclusao(matriculaId, aulaId);

    const concluidas = await progressoRepositorio.contarConcluidas(matriculaId);
    const total = matricula.curso._count.aulas;
    const percentual = calcularPercentual(concluidas, total);

    const aluno = matricula.aluno;

    // RF09: +10 pontos no ranking por aula
    const ranking = await adicionarPontos({
      userId: aluno.id,
      userName: aluno.nome,
      referenceId: aulaId,
      points: env.PONTOS_POR_AULA,
    });

    // RN03: certificado só quando chega a 100% (e se ainda não tiver um)
    let certificado: 'EMITIDO' | 'PENDENTE' | 'NAO_SE_APLICA' = 'NAO_SE_APLICA';
    let codigoCertificado = matricula.codigoCertificado;
    if (percentual === 100 && !codigoCertificado) {
      const r = await emitirCertificado(matriculaId, {
        recipientName: aluno.nome,
        recipientEmail: aluno.email,
        activityTitle: matricula.curso.titulo,
        activityType: 'COURSE',
        issuerName: 'EduHub',
        workloadHours: matricula.curso.cargaHoraria ?? undefined,
      });
      certificado = r.status;
      if (r.codigo) {
        codigoCertificado = r.codigo;
        await matriculasRepositorio.salvarCodigoCertificado(matriculaId, r.codigo);
      }
    }

    return {
      matriculaId,
      aulaId,
      aulasConcluidas: concluidas,
      totalAulas: total,
      percentual,
      cursoConcluido: percentual === 100,
      ranking, // ENVIADO ou PENDENTE
      certificado, // EMITIDO, PENDENTE ou NAO_SE_APLICA
      codigoCertificado,
    };
  },

  async progressoDoAluno(alunoId: string) {
    if (!(await alunosRepositorio.buscarPorId(alunoId))) {
      throw new ErroNegocio(404, 'ALUNO_NAO_ENCONTRADO', `Aluno ${alunoId} não encontrado.`);
    }

    const matriculas = await progressoRepositorio.matriculasDoAluno(alunoId);

    return matriculas.map((m) => ({
      matriculaId: m.id,
      cursoId: m.cursoId,
      curso: m.curso.titulo,
      aulasConcluidas: m._count.aulasConcluidas,
      totalAulas: m.curso._count.aulas,
      percentual: calcularPercentual(m._count.aulasConcluidas, m.curso._count.aulas),
      codigoCertificado: m.codigoCertificado,
    }));
  },
};
