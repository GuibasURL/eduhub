// rotas de feedback dos cursos (RF07, RF08)
import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { feedbackServico } from '../servicos/feedback.servico';
import { erroSchema, feedbackSchema, idParamSchema } from './esquemas';

export async function feedbackRotas(app: FastifyInstance) {
  const api = app.withTypeProvider<ZodTypeProvider>();

  
  api.post(
    '/api/v1/cursos/:id/feedbacks',
    {
      schema: {
        tags: ['Feedback'],
        summary: 'Registra um feedback para o curso (RF07)',
        params: idParamSchema,
        body: z.object({
          alunoId: z.string().uuid(),
          nota: z.number().int().min(1).max(5),
          comentario: z.string().trim().min(1),
        }),
        response: {
          201: feedbackSchema,
          403: erroSchema,
          404: erroSchema,
        },
      },
    },
    async (request, reply) => {
      const feedback = await feedbackServico.criar(request.params.id, request.body);
      return reply.status(201).send(feedback);
    }
  );

  
  api.get(
    '/api/v1/cursos/:id/feedbacks',
    {
      schema: {
        tags: ['Feedback'],
        summary: 'Lista os feedbacks de um curso (RF08)',
        params: idParamSchema,
        response: {
          200: z.array(feedbackSchema),
          404: erroSchema,
        },
      },
    },
    async (request) => feedbackServico.listarPorCurso(request.params.id)
  );
}
