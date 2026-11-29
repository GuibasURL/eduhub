// Ponto de entrada: sobe a API na porta configurada (padrão 3001).
import { buildApp } from './app';
import { env } from './config/env';
import { prisma } from './repositorio/prisma';

async function start() {
  const app = buildApp();

  // Encerra com elegância (fecha HTTP e conexão com o banco)
  const shutdown = async (signal: string) => {
    app.log.info(`Recebido ${signal}. Encerrando Serviço Acadêmico...`);
    await app.close();
    await prisma.$disconnect();
    process.exit(0);
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  try {
    await app.listen({ port: env.PORT, host: env.HOST });
    app.log.info(`Swagger UI em http://localhost:${env.PORT}/docs`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

start();
