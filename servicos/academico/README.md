# Serviço Acadêmico (porta 3001)

Serviço principal do EduHub: cursos, aulas, alunos, matrículas, progresso e feedback.
Orquestra as chamadas aos serviços de **Certificados** e **Ranking**, que ficam em repositórios separados
(ver README principal).

## Tecnologias

Mesma stack dos Serviços de Ranking e Certificados: TypeScript + Fastify + Zod, Swagger em `/docs`,
PostgreSQL (Docker) + Prisma e Cockatiel (Retry + Circuit Breaker).

## Como rodar

Pré-requisitos: Node.js 20+ e Docker Desktop aberto.

```bash
cd servicos/academico
npm install
cp .env.example .env          # no PowerShell: copy .env.example .env
docker compose up -d          # sobe o Banco Acadêmico (PostgreSQL na porta 5434)
npx prisma migrate dev        # cria as tabelas e gera o cliente do Prisma
npm run dev                   # API em http://localhost:3001
```

- Swagger: http://localhost:3001/docs
- Saúde: http://localhost:3001/api/v1/health

## Pastas × componentes do diagrama (`docs/arquitetura/workspace.dsl`)

Cada pasta corresponde a um componente do diagrama de Componentes (Nível 3):

| Pasta | Componente no diagrama |
|---|---|
| `src/rotas/` | API REST Acadêmica |
| `src/servicos/` | Serviço de Cursos, Serviço de Progresso, Serviço de Feedback |
| `src/repositorio/` | Repositório (acesso ao Banco Acadêmico, SQLite) |
| `src/clientes/` | Cliente de Certificados, Cliente de Ranking (Retry + Circuit Breaker) |
| `src/pendencias/` | Reprocessador de Pendências |
