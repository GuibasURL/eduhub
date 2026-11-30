import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error('Erro: DATABASE_URL não definida no ambiente (.env).');
  process.exit(1);
}

const adapter = new PrismaPg({ connectionString: databaseUrl });
const prisma = new PrismaClient({ adapter });

const instrutoresSeed = [
  { nome: 'Ana Silva', email: 'ana.silva@eduhub.dev' },
  { nome: 'Carlos Mendes', email: 'carlos.mendes@eduhub.dev' },
];

const alunosSeed = [
  { nome: 'Beatriz Costa', email: 'beatriz.costa@aluno.eduhub.dev' },
  { nome: 'Diego Oliveira', email: 'diego.oliveira@aluno.eduhub.dev' },
  { nome: 'Fernanda Lima', email: 'fernanda.lima@aluno.eduhub.dev' },
];

const cursosSeed = [
  {
    instrutorEmail: 'ana.silva@eduhub.dev',
    titulo: 'TypeScript na Prática',
    descricao: 'Fundamentos de tipagem estática, interfaces, generics e boas práticas com TypeScript.',
    cargaHoraria: 12,
    aulas: [
      { ordem: 1, titulo: 'Introdução e configuração do compilador' },
      { ordem: 2, titulo: 'Tipos primitivos, unions e interfaces' },
      { ordem: 3, titulo: 'Generics e utilitários de tipo' },
    ],
  },
  {
    instrutorEmail: 'ana.silva@eduhub.dev',
    titulo: 'APIs REST com Fastify e Zod',
    descricao: 'Construção de serviços HTTP tipados com validação de esquemas e documentação Swagger.',
    cargaHoraria: 16,
    aulas: [
      { ordem: 1, titulo: 'Estrutura inicial de um servidor Fastify' },
      { ordem: 2, titulo: 'Validação de entradas e respostas com Zod' },
      { ordem: 3, titulo: 'Tratamento padronizado de erros de negócio' },
    ],
  },
  {
    instrutorEmail: 'carlos.mendes@eduhub.dev',
    titulo: 'PostgreSQL e Modelagem com Prisma',
    descricao: 'Modelagem relacional, chaves estrangeiras, migrações e consultas com Prisma ORM.',
    cargaHoraria: 10,
    aulas: [
      { ordem: 1, titulo: 'Entidades, relacionamentos e constraints' },
      { ordem: 2, titulo: 'Migrações e gerenciamento de schema' },
      { ordem: 3, titulo: 'Consultas relacionais e transações' },
    ],
  },
];

async function main() {
  const resumo = await prisma.$transaction(async (tx) => {
    // 1. Instrutores (independentes; cursos dependem deles)
    const instrutoresPorEmail = new Map<string, string>();
    for (const dados of instrutoresSeed) {
      const instrutor = await tx.instrutor.upsert({
        where: { email: dados.email },
        update: { nome: dados.nome },
        create: dados,
      });
      instrutoresPorEmail.set(instrutor.email, instrutor.id);
    }

    // 2. Alunos (independentes)
    for (const dados of alunosSeed) {
      await tx.aluno.upsert({
        where: { email: dados.email },
        update: { nome: dados.nome },
        create: dados,
      });
    }

    // 3. Cursos (dependem de Instrutores) e 4. Aulas (dependem de Cursos)
    let totalCursos = 0;
    let totalAulas = 0;

    for (const cursoDados of cursosSeed) {
      const instrutorId = instrutoresPorEmail.get(cursoDados.instrutorEmail);
      if (!instrutorId) {
        throw new Error(`Instrutor não encontrado para o e-mail: ${cursoDados.instrutorEmail}`);
      }

      const cursoExistente = await tx.curso.findFirst({
        where: { instrutorId, titulo: cursoDados.titulo },
      });

      const curso =
        cursoExistente ??
        (await tx.curso.create({
          data: {
            instrutorId,
            titulo: cursoDados.titulo,
            descricao: cursoDados.descricao,
            cargaHoraria: cursoDados.cargaHoraria,
          },
        }));
      totalCursos += 1;

      for (const aulaDados of cursoDados.aulas) {
        const aulaExistente = await tx.aula.findFirst({
          where: { cursoId: curso.id, ordem: aulaDados.ordem },
        });

        if (!aulaExistente) {
          await tx.aula.create({
            data: {
              cursoId: curso.id,
              titulo: aulaDados.titulo,
              ordem: aulaDados.ordem,
            },
          });
        }
        totalAulas += 1;
      }
    }

    return {
      instrutores: instrutoresSeed.length,
      alunos: alunosSeed.length,
      cursos: totalCursos,
      aulas: totalAulas,
    };
  });

  console.log('Seed concluída com sucesso:', resumo);
}

main()
  .catch((erro) => {
    console.error('Erro ao executar seed:', erro);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
