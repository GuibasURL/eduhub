// rotas de cursos e aulas
import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { cursosServico } from '../servicos/cursos.servico';
import { aulaSchema, cursoComAulasSchema, cursoSchema, erroSchema, idParamSchema } from './esquemas';

export async function cursosRotas(app: FastifyInstance) {
  const api = app.withTypeProvider<ZodTypeProvider>();

  // RF01
  api.post(
    '/api/v1/cursos',
    {
      schema: {
        tags: ['Cursos e aulas'],
        summary: 'Cadastra um curso (RF01)',
        body: z.object({
          instrutorId: z.string().uuid(), // dono do curso
          titulo: z.string().min(2),
          descricao: z.string().min(1),
          cargaHoraria: z.number().int().positive().optional(),
        }),
        response: { 201: cursoSchema, 404: erroSchema },
      },
    },
    async (request, reply) => {
      const curso = await cursosServico.criarCurso(request.body);
      return reply.status(201).send(curso);
    }
  );

  api.get(
    '/api/v1/cursos',
    {
      schema: {
        tags: ['Cursos e aulas'],
        summary: 'Lista os cursos',
        response: { 200: z.array(cursoComAulasSchema) },
      },
    },
    async () => cursosServico.listarCursos()
  );

  api.get(
    '/api/v1/cursos/:id',
    {
      schema: {
        tags: ['Cursos e aulas'],
        summary: 'Mostra um curso com suas aulas',
        params: idParamSchema,
        response: { 200: cursoComAulasSchema, 404: erroSchema },
      },
    },
    async (request) => cursosServico.buscarCurso(request.params.id)
  );

  // RN14: só o dono e só enquanto nenhum aluno terminou
  api.put(
    '/api/v1/cursos/:id',
    {
      schema: {
        tags: ['Cursos e aulas'],
        summary: 'Altera um curso (RN14)',
        params: idParamSchema,
        body: z.object({
          instrutorId: z.string().uuid(),
          titulo: z.string().min(2).optional(),
          descricao: z.string().min(1).optional(),
          cargaHoraria: z.number().int().positive().optional(),
        }),
        response: { 200: cursoSchema, 403: erroSchema, 404: erroSchema, 409: erroSchema },
      },
    },
    async (request) => cursosServico.editarCurso(request.params.id, request.body)
  );

  // RF02 (+ RN14)
  api.post(
    '/api/v1/cursos/:id/aulas',
    {
      schema: {
        tags: ['Cursos e aulas'],
        summary: 'Cadastra uma aula no curso (RF02, RN14)',
        params: idParamSchema,
        body: z.object({
          instrutorId: z.string().uuid(),
          titulo: z.string().min(2),
          ordem: z.number().int().positive().optional(), // se não mandar, vai pro final
        }),
        response: { 201: aulaSchema, 403: erroSchema, 404: erroSchema, 409: erroSchema },
      },
    },
    async (request, reply) => {
      const aula = await cursosServico.criarAula(request.params.id, request.body);
      return reply.status(201).send(aula);
    }
  );

  // RN14
  api.put(
    '/api/v1/cursos/:id/aulas/:aulaId',
    {
      schema: {
        tags: ['Cursos e aulas'],
        summary: 'Altera uma aula do curso (RN14)',
        params: z.object({ id: z.string().uuid(), aulaId: z.string().uuid() }),
        body: z.object({
          instrutorId: z.string().uuid(),
          titulo: z.string().min(2).optional(),
          ordem: z.number().int().positive().optional(),
        }),
        response: { 200: aulaSchema, 403: erroSchema, 404: erroSchema, 409: erroSchema },
      },
    },
    async (request) =>
      cursosServico.editarAula(request.params.id, request.params.aulaId, request.body)
  );
}
