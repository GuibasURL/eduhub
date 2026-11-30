// retry + circuit breaker (cockatiel) pras chamadas ao ranking e ao certificados
import {
  BrokenCircuitError,
  CircuitState,
  ConsecutiveBreaker,
  ExponentialBackoff,
  circuitBreaker,
  handleWhen,
  retry,
  wrap,
} from 'cockatiel';

// erro com o status http da resposta
export class ErroHttp extends Error {
  constructor(public readonly status: number, mensagem: string) {
    super(mensagem);
  }
}

// só conta como falha o que é problema do outro serviço (fora do ar, timeout, 5xx).
// 4xx (ex: 400, 409) é o serviço respondendo "não": repetir não muda nada.
// e se o circuito já está aberto, também não adianta repetir
const falhas = handleWhen(
  (err) =>
    !(err instanceof BrokenCircuitError) && !(err instanceof ErroHttp && err.status < 500)
);

export function criarPolitica(nome: string) {
  // RN09: 3 tentativas no total (1 + 2 repetições), esperando cada vez mais
  const politicaRetry = retry(falhas, {
    maxAttempts: 2,
    backoff: new ExponentialBackoff({ initialDelay: 500, maxDelay: 2000 }),
  });

  // RN10: depois de 3 falhas seguidas o circuito abre e fica 30s sem chamar
  const disjuntor = circuitBreaker(falhas, {
    halfOpenAfter: 30_000,
    breaker: new ConsecutiveBreaker(3),
  });

  politicaRetry.onRetry((e) => console.warn(`[${nome}] falhou, tentando de novo (${e.attempt}ª repetição)`));
  disjuntor.onBreak(() => console.warn(`[${nome}] circuito ABERTO`));
  disjuntor.onHalfOpen(() => console.warn(`[${nome}] circuito MEIO-ABERTO, testando...`));
  disjuntor.onReset(() => console.info(`[${nome}] circuito FECHADO, voltou ao normal`));

  return {
    executar: <T>(fn: () => Promise<T>) => wrap(politicaRetry, disjuntor).execute(fn),
    estado: () => CircuitState[disjuntor.state], // Closed, Open, HalfOpen
  };
}

// faz a requisição com timeout de 3s. Se não vier 2xx, lança ErroHttp
async function requisicao(url: string, opcoes: RequestInit = {}) {
  const resposta = await fetch(url, { ...opcoes, signal: AbortSignal.timeout(3000) });
  const dados = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    throw new ErroHttp(resposta.status, `HTTP ${resposta.status}: ${JSON.stringify(dados)}`);
  }
  return dados;
}

export function postJson(url: string, corpo: unknown) {
  return requisicao(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(corpo),
  });
}

export function getJson(url: string) {
  return requisicao(url);
}
