workspace "EduHub - N1 Contexto" "Nível 1: quem usa o EduHub e quais serviços o compõem." {

    model {
        instrutor = person "Instrutor" "Cadastra cursos e aulas e consulta o feedback dos alunos."
        aluno = person "Aluno" "Acessa aulas, conclui, avalia e recebe progresso, pontos e certificado."
        qualquer = person "Qualquer pessoa" "Valida certificados pelo código de verificação."
        outros = softwareSystem "Outros sistemas" "Eventos, palestras e treinamentos que reutilizam o serviço de Certificados." "Externo"

        ctxCursos = softwareSystem "EduHub (Serviço de Cursos)" "Cursos, aulas, matrículas, progresso e feedback."
        ctxRanking = softwareSystem "Serviço de Ranking" "Pontos e ranking."
        ctxCertificados = softwareSystem "Serviço de Certificados" "Reutilizável." "Reutilizavel"

        instrutor -> ctxCursos "Cadastra cursos e aulas"
        ctxCursos -> instrutor "Entrega o feedback dos alunos"
        aluno -> ctxCursos "Acessa aulas, conclui e avalia"
        ctxCursos -> aluno "Entrega progresso e certificado"
        qualquer -> ctxCursos "Valida certificado pelo código"
        ctxCursos -> ctxRanking "Registra pontos e consulta ranking"
        ctxCursos -> ctxCertificados "Emite certificado"
        outros -> ctxCertificados "Emite e valida certificados"
    }

    views {
        systemContext ctxCursos "C1-Contexto" "Nível 1: Contexto do Sistema EduHub." {
            include *
            include outros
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
            element "Reutilizavel" {
                background #2e9e5b
                color #ffffff
            }
        }
    }
}