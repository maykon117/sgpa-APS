const BASE_URL = 'http://127.0.0.1:11434';
const MODELO_PADRAO = 'qwen2.5:0.5b';
const CONTEXTO_MAXIMO = 2048;
const TOKENS_MAXIMOS = 768;

class IAIndisponivelError extends Error {
  constructor(mensagem, detalhe) {
    super(mensagem);
    this.name = 'IAIndisponivelError';
    this.status = 503;
    this.detalhe = detalhe;
  }
}

function extrairJSON(texto) {
  const limpo = String(texto || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '');
  return JSON.parse(limpo);
}

/**
 * Chama o Ollama local pedindo JSON e valida o resultado.
 * @param {object} opcoes
 * @param {string} opcoes.systemPrompt  instrucoes fixas (papel, regras, formato)
 * @param {string} opcoes.userPrompt    conteudo da requisicao (dados delimitados)
 * @param {(obj:any)=>any} opcoes.validar  recebe o JSON e devolve o objeto
 *        saneado, ou lanca Error se o formato for invalido
 */
async function gerarJSON({ systemPrompt, userPrompt, validar }) {
  const modelo = process.env.OLLAMA_MODEL || MODELO_PADRAO;
  const timeoutMs = Number(process.env.IA_LOCAL_TIMEOUT_MS) || 120000;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let resposta;
  try {
    resposta = await fetch(`${BASE_URL}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: modelo,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        stream: false,
        format: 'json',
        keep_alive: '1m',
        options: {
          temperature: 0.2,
          num_ctx: CONTEXTO_MAXIMO,
          num_predict: TOKENS_MAXIMOS,
        },
      }),
      signal: controller.signal,
    });
  } catch (err) {
    throw new IAIndisponivelError(
      err.name === 'AbortError'
        ? 'O modelo local demorou demais para responder.'
        : 'Nao foi possivel conectar ao Ollama local. Verifique se ele esta em execucao.',
      err.message
    );
  } finally {
    clearTimeout(timer);
  }

  if (!resposta.ok) {
    console.error(`Ollama local respondeu HTTP ${resposta.status}.`);
    throw new IAIndisponivelError(
      'O Ollama local retornou um erro. Verifique se o modelo esta instalado.',
      `HTTP ${resposta.status}`
    );
  }

  let dados;
  try {
    dados = await resposta.json();
  } catch {
    throw new IAIndisponivelError('Resposta invalida do Ollama local.');
  }

  const texto = dados?.message?.content;
  if (!texto) {
    throw new IAIndisponivelError('O Ollama local nao devolveu conteudo.');
  }

  try {
    return validar(extrairJSON(texto));
  } catch (err) {
    console.error('Resposta do modelo local fora do formato esperado:', err.message);
    throw new IAIndisponivelError('A resposta do modelo local veio em formato inesperado.', err.message);
  }
}

// ---------- Helpers de validacao (US16) ----------
function texto(valor, max = 600) {
  if (typeof valor !== 'string' || !valor.trim()) throw new Error('campo de texto ausente');
  return valor.trim().slice(0, max);
}

function listaDeTextos(valor, maxItens = 8, maxChars = 300) {
  if (!Array.isArray(valor)) throw new Error('lista ausente');
  return valor
    .filter((v) => typeof v === 'string' && v.trim())
    .slice(0, maxItens)
    .map((v) => v.trim().slice(0, maxChars));
}

module.exports = { gerarJSON, IAIndisponivelError, texto, listaDeTextos };
