// rotas de concluir aula e ver progresso
import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { progressoServico } from '../servicos/progresso.servico';
import { erroSchema, idParamSchema } from './esquemas';

const conclusaoSchema = z.object({
  matriculaId: z.string(),
  aulaId: z.string(),
  aulasConcluidas: z.number().int(),
  totalAulas: z.number().int(),
  percentual: z.number().int(),
  cursoConcluido: z.boolean(),
  ranking: z.enum(['ENVIADO', 'PENDENTE']),
  certificado: z.enum(['EMITIDO', 'PENDENTE', 'NAO_SE_APLICA']),
  codigoCertificado: z.string().nullable(),
});

const progressoCursoSchema = z.object({
  matriculaId: z.string(),
  cursoId: z.string(),
  curso: z.string(),
  aulasConcluidas: z.number().int(),
  totalAulas: z.number().int(),
  percentual: z.number().int(),
  codigoCertificado: z.string().nullable(),
});

export async function progressoRotas(app: FastifyInstance) {
  const api = app.withTypeProvider<ZodTypeProvider>();

  // RF05: mesma rota que está no diagrama (workspace.dsl)
  api.post(
    '/api/v1/matriculas/:id/aulas/:aulaId/concluir',
    {
      schema: {
        tags: ['Progresso'],
        summary: 'Marca uma aula como concluída (RF05)',
        params: z.object({ id: z.string().uuid(), aulaId: z.string().uuid() }),
        response: { 201: conclusaoSchema, 404: erroSchema, 409: erroSchema },
      },
    },
    async (request, reply) => {
      const resultado = await progressoServico.concluirAula(request.params.id, request.params.aulaId);
      return reply.status(201).send(resultado);
    }
  );

  // RF06: % de cada curso em que o aluno está matriculado
  api.get(
    '/api/v1/alunos/:id/progresso',
    {
      schema: {
        tags: ['Progresso'],
        summary: 'Mostra o progresso do aluno em cada curso (RF06)',
        params: idParamSchema,
        response: { 200: z.array(progressoCursoSchema), 404: erroSchema },
      },
    },
    async (request) => progressoServico.progressoDoAluno(request.params.id)
  );
}
