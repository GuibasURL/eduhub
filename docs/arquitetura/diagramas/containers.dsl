workspace "EduHub - N2 Containers" "Nível 2: aplicação web, serviços e um banco por serviço." {

    !identifiers hierarchical

    model {
        instrutor = person "Instrutor" "Cadastra cursos e aulas e consulta o feedback dos alunos."
        aluno = person "Aluno" "Acessa aulas, conclui, avalia e recebe progresso, pontos e certificado."
        qualquer = person "Qualquer pessoa" "Valida certificados pelo código de verificação."
        outros = softwareSystem "Outros sistemas" "Eventos, palestras e treinamentos que reutilizam o serviço de Certificados." "Externo"

        eduhub = softwareSystem "EduHub" "Plataforma de ensino online dividida em serviços independentes (SOA)." {
            web = container "Aplicação Web" "Interface para instrutores e alunos. Consome as APIs dos três serviços." "HTML + JavaScript" "WebApp"
            cursos = container "Serviço de Cursos" "Cursos, aulas, alunos, matrículas, progresso e feedback. Aciona pontuação e emissão de certificado." "TypeScript + Fastify, API REST + OpenAPI" "Servico"
            ranking = container "Serviço de Ranking" "Soma pontos por usuário e devolve o ranking." "TypeScript + Fastify, API REST + OpenAPI" "Servico"
            certificados = container "Serviço de Certificados" "Reutilizável. Emite, valida e lista certificados; não conhece cursos." "TypeScript + Fastify, API REST + OpenAPI (/docs)" "Reutilizavel"

            dbCursos = container "Banco de Cursos" "Cursos, aulas, alunos, matrículas, progresso, feedback e pendências." "PostgreSQL" "Database"
            dbRanking = container "Banco de Ranking" "Pontos por usuário." "PostgreSQL" "Database"
            dbCertificados = container "Banco de Certificados" "Certificados emitidos e códigos de verificação." "PostgreSQL" "Database"
        }

        instrutor -> eduhub.web "Usa" "HTTPS"
        aluno -> eduhub.web "Usa" "HTTPS"
        qualquer -> eduhub.web "Valida pelo código" "HTTPS"
        outros -> eduhub.certificados "Usa a API" "REST/JSON"

        eduhub.web -> eduhub.cursos "Cursos, aulas, matrículas, progresso e feedback" "REST/JSON síncrono"
        eduhub.web -> eduhub.ranking "Consulta o ranking" "REST/JSON síncrono"
        eduhub.web -> eduhub.certificados "Valida e lista certificados" "REST/JSON síncrono"
        eduhub.cursos -> eduhub.ranking "Registra pontos" "REST/JSON síncrono, Retry + Circuit Breaker"
        eduhub.cursos -> eduhub.certificados "Emite certificado" "REST/JSON síncrono, Retry + Circuit Breaker"

        eduhub.cursos -> eduhub.dbCursos "Lê e grava"
        eduhub.ranking -> eduhub.dbRanking "Lê e grava"
        eduhub.certificados -> eduhub.dbCertificados "Lê e grava"
    }

    views {
        container eduhub "C2-Containers" "Nível 2: Containers do EduHub." {
            include *
            # autolayout tb
        }

        styles {
            element "Person" {
                shape Person
                background #08427b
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
            element "WebApp" {
                shape WebBrowser
            }
            element "Reutilizavel" {
                background #2e9e5b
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