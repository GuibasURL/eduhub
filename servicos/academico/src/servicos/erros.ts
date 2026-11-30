// Erro de regra de negócio. Os serviços lançam este erro e o app.ts
// transforma em resposta HTTP com o status e a mensagem certos.
export class ErroNegocio extends Error {
  constructor(
    public readonly status: number, // ex.: 404 não encontrado, 409 conflito
    public readonly codigo: string, // ex.: 'CURSO_NAO_ENCONTRADO'
    mensagem: string
  ) {
    super(mensagem);
  }
}
