// erro de regra de negócio (o app.ts vira resposta http)
export class ErroNegocio extends Error {
  constructor(
    public readonly status: number, // 404, 409...
    public readonly codigo: string, // ex: 'CURSO_NAO_ENCONTRADO'
    mensagem: string
  ) {
    super(mensagem);
  }
}
