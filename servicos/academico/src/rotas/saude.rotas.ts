// Rota de saúde: mostra se o serviço está no ar e se o Banco Acadêmico responde.
import { FastifyInstance } from 'fastify';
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
        timestamp: new Date().toISOString(),
      };
    }
  );
}
