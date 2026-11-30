// chama o serviço de ranking (repo do Randson) - POST /api/v1/points
import { env } from '../config/env';
import { registrarPendencia } from '../pendencias/pendencias';
import { criarPolitica, postJson } from './resiliencia';

export const politicaRanking = criarPolitica('Ranking');

// formato que o ranking espera
export type PontosPayload = {
  userId: string;
  userName: string;
  referenceId: string; // id da aula. O ranking não soma duas vezes a mesma (RN07)
  points: number;
};

// chamada "crua", usada também pelo reprocessador
export function enviarPontos(payload: PontosPayload) {
  return politicaRanking.executar(() => postJson(`${env.RANKING_URL}/api/v1/points`, payload));
}

// RF09: tenta enviar; se não der, vira pendência (RN11)
export async function adicionarPontos(payload: PontosPayload) {
  try {
    await enviarPontos(payload);
    return 'ENVIADO' as const;
  } catch (err) {
    await registrarPendencia('PONTOS', payload, err);
    return 'PENDENTE' as const;
  }
}
