// rotas pra ver as pendências e forçar o reprocessamento (ajuda na demo)
import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { pendenciasRepositorio } from '../repositorio/pendencias.repositorio';
import { reprocessarPendencias } from '../pendencias/reprocessador';

const pendenciaSchema = z.object({
  id: z.string(),
  tipo: z.enum(['PONTOS', 'CERTIFICADO']),
  status: z.enum(['PENDENTE', 'CONCLUIDA']),
  tentativas: z.number().int(),
  ultimoErro: z.string().nullable(),
  payload: z.unknown(),
  criadoEm: z.date(),
  atualizadoEm: z.date(),
});

export async function pendenciasRotas(app: FastifyInstance) {
  const api = app.withTypeProvider<ZodTypeProvider>();

  api.get(
    '/api/v1/pendencias',
    {
      schema: {
        tags: ['Pendências'],
        summary: 'Lista as chamadas que falharam (pendentes e já resolvidas)',
        response: { 200: z.array(pendenciaSchema) },
      },
    },
    async () => pendenciasRepositorio.listarTodas()
  );

  // não precisa esperar o minuto do reprocessador
  api.post(
    '/api/v1/pendencias/reprocessar',
    {
      schema: {
        tags: ['Pendências'],
        summary: 'Tenta reenviar as pendências agora (RF14)',
        response: { 200: z.object({ total: z.number().int(), resolvidas: z.number().int() }) },
      },
    },
    async () => reprocessarPendencias()
  );
}
