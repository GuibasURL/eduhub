// guarda a chamada que falhou pra tentar de novo depois (RN11)
import { TipoPendencia } from '../generated/prisma/client';
import { pendenciasRepositorio } from '../repositorio/pendencias.repositorio';

export async function registrarPendencia(tipo: TipoPendencia, payload: unknown, erro: unknown) {
  const mensagem = erro instanceof Error ? erro.message : String(erro);
  console.warn(`[Pendências] ${tipo} não foi enviado, ficou pendente: ${mensagem}`);
  await pendenciasRepositorio.criar(tipo, payload, mensagem);
}
