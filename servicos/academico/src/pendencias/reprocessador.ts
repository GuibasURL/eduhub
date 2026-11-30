// Reprocessador de Pendências: a cada minuto tenta reenviar o que ficou pendente (RF14)
import { enviarCertificado, PendenciaCertificado } from '../clientes/certificados.cliente';
import { enviarPontos, PontosPayload } from '../clientes/ranking.cliente';
import { env } from '../config/env';
import { matriculasRepositorio } from '../repositorio/matriculas.repositorio';
import { pendenciasRepositorio } from '../repositorio/pendencias.repositorio';

export async function reprocessarPendencias() {
  const pendentes = await pendenciasRepositorio.listarPendentes();
  let resolvidas = 0;

  for (const p of pendentes) {
    try {
      if (p.tipo === 'PONTOS') {
        await enviarPontos(p.payload as PontosPayload);
      } else {
        const { matriculaId, corpo } = p.payload as PendenciaCertificado;
        // se o certificado já foi salvo por outro caminho, não emite de novo
        const matricula = await matriculasRepositorio.buscarPorId(matriculaId);
        if (!matricula?.codigoCertificado) {
          const codigo = await enviarCertificado(corpo);
          await matriculasRepositorio.salvarCodigoCertificado(matriculaId, codigo);
        }
      }
      await pendenciasRepositorio.marcarConcluida(p.id);
      resolvidas++;
    } catch (err) {
      await pendenciasRepositorio.registrarFalha(p.id, err instanceof Error ? err.message : String(err));
    }
  }

  if (pendentes.length > 0) {
    console.info(`[Pendências] ${resolvidas} de ${pendentes.length} resolvidas`);
  }
  return { total: pendentes.length, resolvidas };
}

export function iniciarReprocessador() {
  setInterval(() => {
    reprocessarPendencias().catch((err) => console.error('[Pendências] erro no reprocessador', err));
  }, env.INTERVALO_PENDENCIAS_MS);
  console.info(`[Pendências] reprocessador rodando a cada ${env.INTERVALO_PENDENCIAS_MS / 1000}s`);
}
