// rotas de instrutores
import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { cursosServico } from '../servicos/cursos.servico';
import { erroSchema, instrutorSchema } from './esquemas';

export async function instrutoresRotas(app: FastifyInstance) {
  const api = app.withTypeProvider<ZodTypeProvider>();

  api.post(
    '/api/v1/instrutores',
    {
      schema: {
        tags: ['Instrutores'],
        summary: 'Cadastra um instrutor',
        body: z.object({
          nome: z.string().min(2),
          email: z.string().email(),
        }),
        response: { 201: instrutorSchema, 409: erroSchema },
      },
    },
    async (request, reply) => {
      const instrutor = await cursosServico.criarInstrutor(request.body);
      return reply.status(201).send(instrutor);
    }
  );

  api.get(
    '/api/v1/instrutores',
    {
      schema: {
        tags: ['Instrutores'],
        summary: 'Lista os instrutores',
        response: { 200: z.array(instrutorSchema) },
      },
    },
    async () => cursosServico.listarInstrutores()
  );
}
