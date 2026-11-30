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

// não adianta repetir se o circuito já está aberto
const falhas = handleWhen((err) => !(err instanceof BrokenCircuitError));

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

// POST com json e timeout de 3s. Se não vier 2xx, lança erro
export async function postJson(url: string, corpo: unknown) {
  const resposta = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(corpo),
    signal: AbortSignal.timeout(3000),
  });
  const dados = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    throw new Error(`HTTP ${resposta.status}: ${JSON.stringify(dados)}`);
  }
  return dados;
}
