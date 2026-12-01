workspace "EduHub - C4 Navegável" "Plataforma de Ensino Online (SOA) - Navegação entre N1, N2 e N3." {

    !identifiers hierarchical

    model {
        # =====================================================================
        # ATORES E SISTEMAS EXTERNOS
        # =====================================================================
        instrutor = person "Instrutor" "Cadastra e altera os próprios cursos e aulas (RN14) e consulta o feedback dos alunos."
        aluno = person "Aluno" "Acessa aulas, conclui, avalia e recebe progresso, pontos e certificado."
        qualquer = person "Qualquer pessoa" "Valida certificados pelo código de verificação."
        outros = softwareSystem "Outros sistemas" "Eventos, palestras e treinamentos que reutilizam o serviço de Certificados." "Externo"

        # =====================================================================
        # SISTEMA PRINCIPAL (N1 -> N2 -> N3)
        # =====================================================================
        eduhub = softwareSystem "EduHub" "Plataforma de ensino online dividida em serviços independentes (SOA)." {

            web = container "Aplicação Web" "Interface para instrutores e alunos. Consome as APIs dos três serviços." "HTML + JavaScript" "WebApp"

            # ----- Container 1: Serviço de Cursos (com seus componentes N3) -----
            cursos = container "Serviço de Cursos" "Cursos, aulas, alunos, matrículas, progresso e feedback. Aciona pontuação e emissão de certificado." "TypeScript + Fastify, API REST (HTTP/JSON) + OpenAPI" "Servico" {
                rotas = component "Rotas REST" "Expõe endpoints de instrutores, cursos, aulas, alunos, matrículas, progresso e feedback." "Controllers REST + OpenAPI"
                cursoAulas = component "Serviço de Cursos, Aulas, Alunos e Matrículas" "Cadastra instrutores, cursos e aulas (alterando apenas os próprios - RN14), alunos e garante matrícula única (RF01-RF04, RN05)." "servicos/cursos.servico.ts"
                progresso = component "Serviço de Progresso" "Marca aulas concluídas, calcula progresso e, após salvar, aciona Ranking e Certificados (RF05, RF06, RF09, RF11, RN04)." "servicos/progresso.servico.ts"
                feedback = component "Serviço de Feedback" "Registra e consulta avaliações com nota 1..5 (RF07, RF08)." "Serviço de aplicação"
                clienteRanking = component "Ranking Cliente" "Chama Ranking com Retry (3x) e Circuit Breaker (RN09, RN10)." "fetch + Cockatiel" "Resiliencia"
                clienteCertificados = component "Certificados de Clientes" "Chama Certificados com Retry (3x) e Circuit Breaker (RN09, RN10)." "fetch + Cockatiel" "Resiliencia"
                pendencias = component "Gerenciador de Pendências" "Guarda chamadas que falharam (RN11)." "Componente de resiliência" "Resiliencia"
                reprocessador = component "Reprocessador de Pendências" "Reenvia pendências a cada minuto (RF14)." "Agendador" "Resiliencia"
                repositorio = component "Repositório de Cursos" "Persiste dados acadêmicos e pendências." "Prisma ORM"
            }

            # ----- Container 2: Serviço de Ranking (com seus componentes N3) -----
            ranking = container "Serviço de Ranking" "Soma pontos por usuário e devolve o ranking." "TypeScript + Fastify, API REST (HTTP/JSON) + OpenAPI" "Servico" {
                api = component "API de Ranking" "Expõe endpoints de pontuação e consulta ao ranking." "Controllers REST + OpenAPI"
                gestaoPontos = component "Serviço de Pontuação" "Soma pontos por usuário e ordena o ranking." "Serviço de aplicação"
                repositorio = component "Repositório de Ranking" "Persiste e consulta pontuações." "Camada de persistência"
            }

            # ----- Container 3: Serviço de Certificados (com seus componentes N3) -----
            certificados = container "Serviço de Certificados" "Reutilizável. Emite, valida e lista certificados; não conhece cursos." "TypeScript + Fastify, API REST (HTTP/JSON) + OpenAPI (/docs)" "Reutilizavel" {
                api = component "API de Certificados" "Expõe emitir, validar e listar certificados (/docs)." "Controllers REST + OpenAPI" "Reutilizavel"
                emissao = component "Emissão de Certificados" "Gera código de verificação e grava certificado (RF11, RN12)." "Serviço de aplicação" "Reutilizavel"
                consulta = component "Consulta e Validação" "Valida pelo código e lista certificados (RF12, RF13)." "Serviço de aplicação" "Reutilizavel"
                repositorio = component "Repositório de Certificados" "Persiste e consulta certificados." "Camada de persistência" "Reutilizavel"
            }

            # ----- Bancos de Dados -----
            dbCursos = container "Banco de Cursos" "Cursos, aulas, alunos, matrículas, progresso, feedback e pendências." "PostgreSQL" "Database"
            dbRanking = container "Banco de Ranking" "Pontos por usuário." "PostgreSQL" "Database"
            dbCertificados = container "Banco de Certificados" "Certificados emitidos e códigos de verificação." "PostgreSQL" "Database"
        }

        # =====================================================================
        # RELACIONAMENTOS (Propagam automaticamente de N3 -> N2 -> N1)
        # =====================================================================
        instrutor -> eduhub.web "Cadastra/altera cursos e aulas (RN14) e consulta feedback" "HTTPS"
        aluno -> eduhub.web "Acessa aulas, conclui, avalia e vê certificado" "HTTPS"
        qualquer -> eduhub.web "Valida certificado pelo código" "HTTPS"
        outros -> eduhub.certificados.api "Emite e valida certificados via API" "REST/JSON"

        eduhub.web -> instrutor "Entrega o feedback dos alunos"
        eduhub.web -> aluno "Entrega progresso e certificado"

        eduhub.web -> eduhub.cursos.rotas "Instrutores, cursos, aulas, matrículas, progresso e feedback" "REST/JSON"
        eduhub.web -> eduhub.ranking.api "Consulta o ranking" "REST/JSON"
        eduhub.web -> eduhub.certificados.api "Valida e lista certificados" "REST/JSON"

        # Internos - Serviço de Cursos
        eduhub.cursos.rotas -> eduhub.cursos.cursoAulas "Cadastra instrutores, cursos, aulas, alunos e matrículas"
        eduhub.cursos.rotas -> eduhub.cursos.progresso "Conclui aula e consulta progresso"
        eduhub.cursos.rotas -> eduhub.cursos.feedback "Registra e consulta feedback"
        eduhub.cursos.progresso -> eduhub.cursos.clienteRanking "Registra pontos (+10) após salvar progresso"
        eduhub.cursos.progresso -> eduhub.cursos.clienteCertificados "Emite certificado (última aula) após salvar progresso"
        eduhub.cursos.clienteRanking -> eduhub.cursos.pendencias "Guarda chamada que falhou"
        eduhub.cursos.clienteCertificados -> eduhub.cursos.pendencias "Guarda chamada que falhou"
        eduhub.cursos.reprocessador -> eduhub.cursos.pendencias "Lê pendentes a cada minuto"
        eduhub.cursos.reprocessador -> eduhub.cursos.clienteRanking "Reenvia pontos"
        eduhub.cursos.reprocessador -> eduhub.cursos.clienteCertificados "Reenvia emissão"

        eduhub.cursos.cursoAulas -> eduhub.cursos.repositorio "Lê e grava"
        eduhub.cursos.progresso -> eduhub.cursos.repositorio "Lê e grava"
        eduhub.cursos.feedback -> eduhub.cursos.repositorio "Lê e grava"
        eduhub.cursos.pendencias -> eduhub.cursos.repositorio "Lê e grava"
        eduhub.cursos.repositorio -> eduhub.dbCursos "Lê e grava"

        # Integração entre serviços (propaga para o N2)
        eduhub.cursos.clienteRanking -> eduhub.ranking.api "POST /api/v1/points" "REST/JSON síncrono, Retry + Circuit Breaker"
        eduhub.cursos.clienteCertificados -> eduhub.certificados.api "POST /api/v1/certificates" "REST/JSON síncrono, Retry + Circuit Breaker"

        # Internos - Serviço de Ranking
        eduhub.ranking.api -> eduhub.ranking.gestaoPontos "Registra e consulta pontos"
        eduhub.ranking.gestaoPontos -> eduhub.ranking.repositorio "Lê e grava"
        eduhub.ranking.repositorio -> eduhub.dbRanking "Lê e grava"

        # Internos - Serviço de Certificados
        eduhub.certificados.api -> eduhub.certificados.emissao "Emite certificado"
        eduhub.certificados.api -> eduhub.certificados.consulta "Valida e lista certificados"
        eduhub.certificados.emissao -> eduhub.certificados.repositorio "Grava"
        eduhub.certificados.consulta -> eduhub.certificados.repositorio "Lê"
        eduhub.certificados.repositorio -> eduhub.dbCertificados "Lê e grava"
    }

    views {

        # N1 - Contexto (Duplo clique em EduHub abre o N2)
        systemContext eduhub "N1-Contexto" "Nível 1: Contexto do Sistema EduHub." {
            include *
            # autolayout tb
        }

        # N2 - Containers (Duplo clique em Cursos, Ranking ou Certificados abre o N3 respectivo)
        container eduhub "N2-Containers" "Nível 2: Containers do EduHub." {
            include *
            # autolayout tb
        }

        # N3 - Componentes de cada serviço (acessíveis por duplo clique a partir do N2)
        component eduhub.cursos "N3-Componentes-Cursos" "Nível 3: Componentes do Serviço de Cursos." {
            include *
            # autolayout tb
        }

        component eduhub.ranking "N3-Componentes-Ranking" "Nível 3: Componentes do Serviço de Ranking." {
            include *
            # autolayout tb
        }

        component eduhub.certificados "N3-Componentes-Certificados" "Nível 3: Componentes do Serviço de Certificados." {
            include *
            # autolayout tb
        }

        styles {
            element "Person" {
                shape Person
                background #08427b
                color #ffffff
            }
            element "Software System" {
                background #1168bd
                color #ffffff
            }
            element "Externo" {
                background #999999
                color #ffffff
                border dashed
            }
            element "Container" {
                background #438dd5
                color #ffffff
            }
            element "Component" {
                background #4a90d9
                color #ffffff
            }
            element "WebApp" {
                shape WebBrowser
                background #438dd5
                color #ffffff
            }
            element "Reutilizavel" {
                background #2e9e5b
                color #ffffff
            }
            element "Resiliencia" {
                background #d98e04
                color #ffffff
            }
            element "Database" {
                shape Cylinder
                background #7a8ba0
                color #ffffff
            }
        }
    }
}