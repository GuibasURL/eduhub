// Monta a aplicação Fastify: CORS, Swagger (/docs) e registro das rotas.
import cors from '@fastify/cors';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import Fastify from 'fastify';
import {
  hasZodFastifySchemaValidationErrors,
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
} from 'fastify-type-provider-zod';
import { alunosRotas } from './rotas/alunos.rotas';
import { cursosRotas } from './rotas/cursos.rotas';
import { saudeRotas } from './rotas/saude.rotas';
import { ErroNegocio } from './servicos/erros';

export function buildApp() {
  const app = Fastify({ logger: true });

  // Zod valida as entradas e gera o schema do Swagger
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  app.register(cors, { origin: true });

  app.register(swagger, {
    openapi: {
      info: {
        title: 'Serviço Acadêmico API (EduHub SOA)',
        description:
          'Cursos, aulas, alunos, matrículas, progresso e feedback. Orquestra os Serviços de Ranking e de Certificados com Retry, Circuit Breaker e pendências.',
        version: '1.0.0',
      },
    },
    transform: jsonSchemaTransform,
  });

  app.register(swaggerUi, { routePrefix: '/docs' });

  // Rotas (API REST Acadêmica)
  app.register(saudeRotas);
  app.register(cursosRotas);
  app.register(alunosRotas);

  // Transforma erros em respostas HTTP no formato { error, message }
  app.setErrorHandler((error, _request, reply) => {
    if (error instanceof ErroNegocio) {
      return reply.status(error.status).send({ error: error.codigo, message: error.message });
    }
    if (hasZodFastifySchemaValidationErrors(error)) {
      return reply.status(400).send({ error: 'DADOS_INVALIDOS', message: error.message });
    }
    app.log.error(error);
    return reply.status(500).send({ error: 'ERRO_INTERNO', message: 'Erro inesperado no Serviço Acadêmico.' });
  });

  return app;
}
