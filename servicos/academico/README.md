# Serviço Acadêmico (porta 3001)

Serviço principal do EduHub: cursos, aulas, alunos, matrículas, progresso e feedback.
Orquestra as chamadas aos serviços de **Certificados** e **Ranking**, que ficam em repositórios separados
(ver README principal).

## Pastas × componentes do diagrama (`docs/arquitetura/workspace.dsl`)

Cada pasta corresponde a um componente do diagrama de Componentes (Nível 3):

| Pasta | Componente no diagrama |
|---|---|
| `src/rotas/` | API REST Acadêmica |
| `src/servicos/` | Serviço de Cursos, Serviço de Progresso, Serviço de Feedback |
| `src/repositorio/` | Repositório (acesso ao Banco Acadêmico, SQLite) |
| `src/clientes/` | Cliente de Certificados, Cliente de Ranking (Retry + Circuit Breaker) |
| `src/pendencias/` | Reprocessador de Pendências |
