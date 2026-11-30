// chama o serviço de certificados (repo do Paulo) - POST /api/v1/certificates
import { env } from '../config/env';
import { registrarPendencia } from '../pendencias/pendencias';
import { criarPolitica, postJson } from './resiliencia';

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

// chamada "crua", devolve o código de verificação
export async function enviarCertificado(corpo: CertificadoPayload): Promise<string> {
  const resposta = await politicaCertificados.executar(() =>
    postJson(`${env.CERTIFICADOS_URL}/api/v1/certificates`, corpo)
  );
  return (resposta as { verificationCode: string }).verificationCode;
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
