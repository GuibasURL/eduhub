// rotas de alunos e matrículas
import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { cursosServico } from '../servicos/cursos.servico';
import { alunoSchema, erroSchema, matriculaSchema, alunoComMatriculasSchema } from './esquemas';

export async function alunosRotas(app: FastifyInstance) {
  const api = app.withTypeProvider<ZodTypeProvider>();

  // RF03
  api.post(
    '/api/v1/alunos',
    {
      schema: {
        tags: ['Alunos e matrículas'],
        summary: 'Cadastra um aluno (RF03)',
        body: z.object({
          nome: z.string().min(2),
          email: z.string().email(), // usado no certificado
        }),
        response: { 201: alunoSchema, 409: erroSchema },
      },
    },
    async (request, reply) => {
      const aluno = await cursosServico.criarAluno(request.body);
      return reply.status(201).send(aluno);
    }
  );

  api.get(
    '/api/v1/alunos',
    {
      schema: {
        tags: ['Alunos e matrículas'],
        summary: 'Lista os alunos',
        response: { 200: z.array(alunoComMatriculasSchema) },
      },
    },
    async () => cursosServico.listarAlunos()
  );

  // RF04 (RN05: não deixa matricular duas vezes)
  api.post(
    '/api/v1/matriculas',
    {
      schema: {
        tags: ['Alunos e matrículas'],
        summary: 'Matricula um aluno em um curso (RF04)',
        body: z.object({
          alunoId: z.string().uuid(),
          cursoId: z.string().uuid(),
        }),
        response: { 201: matriculaSchema, 404: erroSchema, 409: erroSchema },
      },
    },
    async (request, reply) => {
      const matricula = await cursosServico.matricular(request.body);
      return reply.status(201).send(matricula);
    }
  );
}
