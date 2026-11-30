// health check: serviço e banco no ar? e como estão os circuitos?
import { FastifyInstance } from 'fastify';
import { politicaCertificados } from '../clientes/certificados.cliente';
import { politicaRanking } from '../clientes/ranking.cliente';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { prisma } from '../repositorio/prisma';

export async function saudeRotas(app: FastifyInstance) {
  app.withTypeProvider<ZodTypeProvider>().get(
    '/api/v1/health',
    {
      schema: {
        tags: ['Saúde'],
        summary: 'Verifica se o serviço e o Banco Acadêmico estão no ar',
        response: {
          200: z.object({
            status: z.enum(['ok', 'degraded']),
            service: z.string(),
            database: z.enum(['up', 'down']),
            circuitos: z.object({ ranking: z.string(), certificados: z.string() }),
            timestamp: z.string(),
          }),
        },
      },
    },
    async () => {
      let bancoNoAr = true;
      try {
        await prisma.$queryRaw`SELECT 1`;
      } catch {
        bancoNoAr = false;
      }

      return {
        status: bancoNoAr ? ('ok' as const) : ('degraded' as const),
        service: 'servico-academico',
        database: bancoNoAr ? ('up' as const) : ('down' as const),
        // Closed = normal, Open = parado, HalfOpen = testando
        circuitos: { ranking: politicaRanking.estado(), certificados: politicaCertificados.estado() },
        timestamp: new Date().toISOString(),
      };
    }
  );
}
