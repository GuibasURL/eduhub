// chama o serviço de certificados (repo do Paulo) - POST /api/v1/certificates
import { env } from '../config/env';
import { registrarPendencia } from '../pendencias/pendencias';
import { criarPolitica, ErroHttp, getJson, postJson } from './resiliencia';

export const politicaCertificados = criarPolitica('Certificados');

// formato que o certificados espera (ele não sabe o que é curso, RN12)
export type CertificadoPayload = {
  recipientName: string;
  recipientEmail: string;
  activityTitle: string;
  activityType: 'COURSE';
  issuerName: 'EduHub';
  workloadHours?: number;
};

// o que guardamos na pendência: a matrícula (pra salvar o código depois) + o corpo
export type PendenciaCertificado = { matriculaId: string; corpo: CertificadoPayload };

type CertificadoResposta = { verificationCode: string; activityTitle: string };

// procura no certificados um que já exista pra essa pessoa e esse curso
async function buscarExistente(corpo: CertificadoPayload) {
  const filtro = new URLSearchParams({ recipientEmail: corpo.recipientEmail, issuerName: corpo.issuerName });
  const lista = (await politicaCertificados.executar(() =>
    getJson(`${env.CERTIFICADOS_URL}/api/v1/certificates?${filtro}`)
  )) as CertificadoResposta[];
  return lista.find((c) => c.activityTitle === corpo.activityTitle) ?? null;
}

// chamada "crua", devolve o código de verificação
export async function enviarCertificado(corpo: CertificadoPayload): Promise<string> {
  try {
    const resposta = (await politicaCertificados.executar(() =>
      postJson(`${env.CERTIFICADOS_URL}/api/v1/certificates`, corpo)
    )) as CertificadoResposta;
    return resposta.verificationCode;
  } catch (err) {
    // 409 = o certificados já emitiu esse certificado antes (ex: a resposta se perdeu).
    // nesse caso pegamos o código do que já existe em vez de virar pendência
    if (err instanceof ErroHttp && err.status === 409) {
      const existente = await buscarExistente(corpo);
      if (existente) return existente.verificationCode;
    }
    throw err;
  }
}

// RF11: tenta emitir; se não der, vira pendência (RN11)
export async function emitirCertificado(matriculaId: string, corpo: CertificadoPayload) {
  try {
    return { status: 'EMITIDO' as const, codigo: await enviarCertificado(corpo) };
  } catch (err) {
    const pendencia: PendenciaCertificado = { matriculaId, corpo };
    await registrarPendencia('CERTIFICADO', pendencia, err);
    return { status: 'PENDENTE' as const, codigo: null };
  }
}
