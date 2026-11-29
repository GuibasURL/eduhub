// Monta a aplicação Fastify: CORS, Swagger (/docs) e registro das rotas.
import cors from '@fastify/cors';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import Fastify from 'fastify';
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
} from 'fastify-type-provider-zod';
import { saudeRotas } from './rotas/saude.rotas';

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

  return app;
}
