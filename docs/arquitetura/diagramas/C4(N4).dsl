@startuml
set separator none
title Diagrama de Código (C4 · Nível 4) - Fluxo: aluno conclui a última aula, pontua no Ranking e recebe o certificado
hide empty members
skinparam shadowing false
skinparam classAttributeIconSize 0
skinparam defaultFontName Arial
skinparam ArrowFontSize 12
skinparam nodesep 40
skinparam ranksep 60

package "eduhub.servicos.academico" {
  class ProgressoRotas {
    + POST /api/v1/matriculas/{id}/aulas/{aulaId}/concluir
  }
  class ProgressoServico {
    + ResultadoConclusao concluirAula(matriculaId, aulaId)
    - int calcularPercentual(concluidas, total)
  }
  class ProgressoRepositorio {
    + Matricula buscarMatricula(id)
    + Aula buscarAula(id)
    + AulaConcluida jaConcluiu(matriculaId, aulaId)
    + AulaConcluida registrarConclusao(matriculaId, aulaId)
    + int contarConcluidas(matriculaId)
  }
  class MatriculasRepositorio {
    + Matricula salvarCodigoCertificado(id, codigo)
  }
  class RankingCliente {
    + StatusEnvio adicionarPontos(payload)
    + Resposta enviarPontos(payload)
  }
  class CertificadosCliente {
    + ResultadoEmissao emitirCertificado(matriculaId, corpo)
    + String enviarCertificado(corpo)
  }
  class PoliticaResiliencia {
    + criarPolitica(nome)
    + executar(fn)
    + postJson(url, corpo)
  }
  class Matricula {
    - String id
    - String codigoCertificado
  }
  class AulaConcluida {
    - String id
    - DateTime concluidaEm
  }
  class Aula {
    - String id
    - String titulo
    - int ordem
  }
  class Curso {
    - String id
    - String titulo
    - int cargaHoraria
  }
  class Aluno {
    - String id
    - String nome
    - String email
  }
  interface PontosPayload {
    + String userId
    + String userName
    + String referenceId
    + int points
  }
  interface CertificadoPayload {
    + String recipientName
    + String recipientEmail
    + String activityTitle
    + String activityType
    + String issuerName
    + int workloadHours
  }
}

package "eduhub.servicos.ranking" {
  class RankingRotas {
    + POST /api/v1/points
  }
  class RankingService {
    + AddPointsResult addPoints(input)
  }
  class ResilientPolicy {
    + execute(fn)
  }
  class RankingRepository {
    + AddPointsResult addPointsIdempotent(input)
  }
  class UserScore {
    - String userId
    - String userName
    - int totalPoints
  }
  class PointEvent {
    - String id
    - String referenceId
    - int points
  }
  interface AddPointsInput {
    + String userId
    + String userName
    + String referenceId
    + int points
    + String reason
  }
  interface AddPointsResult {
    + String userId
    + int pointsAwarded
    + int totalPoints
    + boolean duplicate
  }
}

package "eduhub.servicos.certificados" {
  class CertificateRotas {
    + POST /api/v1/certificates
  }
  class CertificateEmissionService {
    + Certificate issue(command)
  }
  class CertificateRepository {
    + Certificate findDuplicate(email, titulo, emissor)
    + Certificate create(data)
  }
  class CodeGenerator {
    + String generateVerificationCode()
  }
  class DbPolicy {
    + executeWithResilience(fn)
  }
  class Certificate {
    - String id
    - String verificationCode
    - String recipientName
    - String recipientEmail
    - String activityTitle
    - String issuerName
  }
  interface IssueCertificateCommand {
    + String recipientName
    + String recipientEmail
    + String activityTitle
    + String activityType
    + String issuerName
    + int workloadHours
  }
}

ProgressoRotas ..> ProgressoServico : concluirAula(matriculaId, aulaId)
ProgressoServico ..> ProgressoRepositorio : registra a aula e conta\nas concluídas (RN08)
ProgressoServico ..> RankingCliente : +10 pontos por aula (RF09)
ProgressoServico ..> CertificadosCliente : na última aula (100%)\nemite certificado (RN03)
ProgressoServico ..> MatriculasRepositorio : salva o código\ndo certificado
ProgressoRepositorio ..> Matricula : busca
ProgressoRepositorio ..> AulaConcluida : cria
Matricula "1" *-- "0..*" AulaConcluida
AulaConcluida "0..*" --> "1" Aula
Matricula "0..*" --> "1" Aluno
Matricula "0..*" --> "1" Curso
Curso "1" *-- "1..*" Aula

RankingCliente ..> PoliticaResiliencia : executa com Retry\ne Circuit Breaker (RN09, RN10)
CertificadosCliente ..> PoliticaResiliencia : executa com Retry\ne Circuit Breaker (RN09, RN10)

RankingCliente ..> RankingRotas : POST /api/v1/points\n(REST/JSON)
CertificadosCliente ..> CertificateRotas : POST /api/v1/certificates\n(REST/JSON)

RankingRotas ..> RankingService : addPoints(input)
RankingService ..> ResilientPolicy : executa com Retry\ne Circuit Breaker
RankingService ..> RankingRepository : addPointsIdempotent(input)\n(sem duplicar, RN07)
RankingRepository ..> UserScore : soma os pontos
RankingRepository ..> PointEvent : registra o evento
UserScore "1" *-- "0..*" PointEvent

CertificateRotas ..> CertificateEmissionService : issue(command)
CertificateEmissionService ..> CertificateRepository : findDuplicate e create
CertificateEmissionService ..> CodeGenerator : gera o código\nde verificação
CertificateRepository ..> DbPolicy : executa com Retry\ne Circuit Breaker
CertificateRepository ..> Certificate : persiste

RankingCliente ..> PontosPayload : monta o corpo da requisição
CertificadosCliente ..> CertificadoPayload : monta o corpo da requisição
RankingRotas ..> AddPointsInput : recebe
RankingRepository ..> AddPointsResult : retorna
CertificateEmissionService ..> IssueCertificateCommand : recebe

legend right
  |= Símbolo |= Significado |
  | <back:#ADD1B2>(I)</back> | **Interface**: contrato (tipo/interface TypeScript) que define só a estrutura dos dados; nome em itálico |
  | <back:#A9DCDF>(C)</back> | **Classe**: módulo com a lógica real implementada (serviços, repositórios, clientes, entidades) |
endlegend

caption Code View: EduHub - Fluxo de conclusão de curso (Serviço Acadêmico, Serviço de Ranking e Serviço de Certificados)
@enduml
