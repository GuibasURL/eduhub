// API REST Acadêmica: cursos e aulas (RF01, RF02). Perfil: Instrutor.
import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { cursosServico } from '../servicos/cursos.servico';
import { aulaSchema, cursoComAulasSchema, cursoSchema, erroSchema, idParamSchema } from './esquemas';

export async function cursosRotas(app: FastifyInstance) {
  const api = app.withTypeProvider<ZodTypeProvider>();

  // RF01: cadastrar curso
  api.post(
    '/api/v1/cursos',
    {
      schema: {
        tags: ['Cursos e aulas'],
        summary: 'Cadastra um curso (RF01)',
        body: z.object({
          titulo: z.string().min(2),
          descricao: z.string().min(1),
          instrutor: z.string().min(2),
          cargaHoraria: z.number().int().positive().optional(),
        }),
        response: { 201: cursoSchema },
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
        response: { 200: z.array(cursoSchema) },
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

  // RF02: cadastrar aula em um curso existente
  api.post(
    '/api/v1/cursos/:id/aulas',
    {
      schema: {
        tags: ['Cursos e aulas'],
        summary: 'Cadastra uma aula no curso (RF02)',
        params: idParamSchema,
        body: z.object({
          titulo: z.string().min(2),
          ordem: z.number().int().positive().optional(), // se não vier, vai para o final
        }),
        response: { 201: aulaSchema, 404: erroSchema },
      },
    },
    async (request, reply) => {
      const aula = await cursosServico.criarAula(request.params.id, request.body);
      return reply.status(201).send(aula);
    }
  );
}
