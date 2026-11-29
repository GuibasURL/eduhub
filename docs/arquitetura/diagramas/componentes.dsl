workspace "EduHub - N3 Componentes" "Nível 3: Componentes dos três serviços em uma visão unificada." {

    !identifiers hierarchical

    model {
        outros = softwareSystem "Outros sistemas" "Sistemas externos que reutilizam Certificados." "Externo"

        eduhub = softwareSystem "EduHub" {
            web = container "Aplicação Web" "Interface para instrutores e alunos." "HTML + JavaScript" "WebApp"
            dbCursos = container "Banco de Cursos" "Cursos, aulas, progresso, feedback e pendências." "PostgreSQL" "Database"
            dbRanking = container "Banco de Ranking" "Pontos por usuário." "PostgreSQL" "Database"
            dbCertificados = container "Banco de Certificados" "Certificados emitidos e códigos." "PostgreSQL" "Database"

            servicos = container "Serviços SOA do EduHub" "Visão unificada dos componentes internos." "TypeScript + Fastify (APIs REST)" {

                group "Serviço de Cursos" {
                    rotasCursos = component "Rotas REST (Cursos)" "Expõe endpoints de cursos, aulas, matrículas, progresso e feedback." "Rotas Fastify + Zod"
                    cursoAulas = component "Serviço de Cursos e Aulas" "Cadastra cursos e aulas (RF01, RF02)." "Serviço de aplicação"
                    matriculas = component "Serviço de Alunos e Matrículas" "Cadastra alunos e garante matrícula única (RF03, RF04)." "Serviço de aplicação"
                    progresso = component "Serviço de Progresso" "Marca aulas concluídas e calcula progresso (RF05, RF06)." "Serviço de aplicação"
                    feedback = component "Serviço de Feedback" "Registra e consulta avaliações (RF07, RF08)." "Serviço de aplicação"
                    orquestrador = component "Orquestrador de Conclusão" "Aciona Ranking e Certificados após salvar progresso." "Serviço de aplicação"
                    clienteRanking = component "Cliente do Ranking" "Chama Ranking com Retry e Circuit Breaker." "fetch + Cockatiel" "Resiliencia"
                    clienteCertificados = component "Cliente de Certificados" "Chama Certificados com Retry e Circuit Breaker." "fetch + Cockatiel" "Resiliencia"
                    pendencias = component "Gerenciador de Pendências" "Guarda chamadas que falharam (RN11)." "Resiliência" "Resiliencia"
                    reprocessador = component "Reprocessador de Pendências" "Reenvia pendências a cada minuto (RF14)." "Agendador" "Resiliencia"
                    repoCursos = component "Repositório de Cursos" "Persiste dados acadêmicos e pendências." "Prisma ORM"
                }

                group "Serviço de Ranking" {
                    apiRanking = component "API de Ranking" "Expõe endpoints de pontuação e consulta ao ranking." "Rotas Fastify + Zod"
                    gestaoPontos = component "Serviço de Pontuação" "Soma pontos por usuário e ordena o ranking." "Serviço de aplicação"
                    repoRanking = component "Repositório de Ranking" "Persiste e consulta pontuações." "Prisma ORM"
                }

                group "Serviço de Certificados" {
                    apiCertificados = component "API de Certificados" "Expõe emitir, validar e listar certificados (/docs)." "Rotas Fastify + Zod" "Reutilizavel"
                    emissao = component "Emissão de Certificados" "Gera código de verificação e grava certificado (RF11)." "Serviço de aplicação" "Reutilizavel"
                    consulta = component "Consulta e Validação" "Valida pelo código e lista certificados (RF12, RF13)." "Serviço de aplicação" "Reutilizavel"
                    repoCertificados = component "Repositório de Certificados" "Persiste e consulta certificados." "Prisma ORM" "Reutilizavel"
                }
            }
        }

        # Relações Externas
        eduhub.web -> eduhub.servicos.rotasCursos "Chama" "REST/JSON"
        eduhub.web -> eduhub.servicos.apiRanking "Consulta ranking" "REST/JSON"
        eduhub.web -> eduhub.servicos.apiCertificados "Valida e lista" "REST/JSON"
        outros -> eduhub.servicos.apiCertificados "Usa a API" "REST/JSON"

        # Relações - Serviço de Cursos
        eduhub.servicos.rotasCursos -> eduhub.servicos.cursoAulas "Cadastra"
        eduhub.servicos.rotasCursos -> eduhub.servicos.matriculas "Matricula"
        eduhub.servicos.rotasCursos -> eduhub.servicos.progresso "Conclui aula"
        eduhub.servicos.rotasCursos -> eduhub.servicos.feedback "Avalia"
        eduhub.servicos.progresso -> eduhub.servicos.orquestrador "Aciona após salvar"
        eduhub.servicos.orquestrador -> eduhub.servicos.clienteRanking "Registra pontos"
        eduhub.servicos.orquestrador -> eduhub.servicos.clienteCertificados "Emite certificado"
        eduhub.servicos.clienteRanking -> eduhub.servicos.pendencias "Guarda falha"
        eduhub.servicos.clienteCertificados -> eduhub.servicos.pendencias "Guarda falha"
        eduhub.servicos.reprocessador -> eduhub.servicos.pendencias "Lê pendentes"
        eduhub.servicos.reprocessador -> eduhub.servicos.clienteRanking "Reenvia"
        eduhub.servicos.reprocessador -> eduhub.servicos.clienteCertificados "Reenvia"

        eduhub.servicos.cursoAulas -> eduhub.servicos.repoCursos "Lê/grava"
        eduhub.servicos.matriculas -> eduhub.servicos.repoCursos "Lê/grava"
        eduhub.servicos.progresso -> eduhub.servicos.repoCursos "Lê/grava"
        eduhub.servicos.feedback -> eduhub.servicos.repoCursos "Lê/grava"
        eduhub.servicos.pendencias -> eduhub.servicos.repoCursos "Lê/grava"
        eduhub.servicos.repoCursos -> eduhub.dbCursos "Lê e grava"

        # Integração entre Serviços
        eduhub.servicos.clienteRanking -> eduhub.servicos.apiRanking "POST /api/v1/points" "REST/JSON"
        eduhub.servicos.clienteCertificados -> eduhub.servicos.apiCertificados "POST /api/v1/certificates" "REST/JSON"

        # Relações - Serviço de Ranking
        eduhub.servicos.apiRanking -> eduhub.servicos.gestaoPontos "Registra/consulta"
        eduhub.servicos.gestaoPontos -> eduhub.servicos.repoRanking "Lê/grava"
        eduhub.servicos.repoRanking -> eduhub.dbRanking "Lê e grava"

        # Relações - Serviço de Certificados
        eduhub.servicos.apiCertificados -> eduhub.servicos.emissao "Emite"
        eduhub.servicos.apiCertificados -> eduhub.servicos.consulta "Valida/lista"
        eduhub.servicos.emissao -> eduhub.servicos.repoCertificados "Grava"
        eduhub.servicos.consulta -> eduhub.servicos.repoCertificados "Lê"
        eduhub.servicos.repoCertificados -> eduhub.dbCertificados "Lê e grava"
    }

    views {
        component eduhub.servicos "C3-Componentes-Todos-Servicos" "Nível 3: Componentes de Cursos, Ranking e Certificados." {
            include *
            # autolayout tb
        }

        styles {
            element "Externo" {
                background #999999
                color #ffffff
                border dashed
            }
            element "WebApp" {
                shape WebBrowser
                background #438dd5
                color #ffffff
            }
            element "Component" {
                background #4a90d9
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