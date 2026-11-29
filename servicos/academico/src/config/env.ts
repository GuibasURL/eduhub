// Lê e valida as variáveis de ambiente (.env). Se faltar algo, o serviço nem sobe.
import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().default(3001),
  HOST: z.string().default('0.0.0.0'),
  DATABASE_URL: z.string().url('DATABASE_URL deve ser uma URL válida do PostgreSQL'),
  RANKING_URL: z.string().url().default('http://localhost:3334'),
  CERTIFICADOS_URL: z.string().url().default('http://localhost:3333'),
  PONTOS_POR_AULA: z.coerce.number().int().positive().default(10),
  INTERVALO_PENDENCIAS_MS: z.coerce.number().int().positive().default(60_000),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Variáveis de ambiente inválidas:', z.flattenError(parsed.error).fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
