const BASE_URL_PADRAO = 'http://127.0.0.1:11434';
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
 * Chama o servidor Ollama configurado pedindo JSON e valida o resultado.
 * @param {object} opcoes
 * @param {string} opcoes.systemPrompt  instrucoes fixas (papel, regras, formato)
 * @param {string} opcoes.userPrompt    conteudo da requisicao (dados delimitados)
 * @param {(obj:any)=>any} opcoes.validar  recebe o JSON e devolve o objeto
 *        saneado, ou lanca Error se o formato for invalido
 */
async function gerarJSON({ systemPrompt, userPrompt, validar }) {
  const modelo = process.env.OLLAMA_MODEL || MODELO_PADRAO;
  const baseUrl = (process.env.OLLAMA_BASE_URL || BASE_URL_PADRAO).replace(/\/+$/, '');
  const token = process.env.OLLAMA_BEARER_TOKEN;
  const ollamaCloud = baseUrl === 'https://ollama.com';
  const timeoutMs = Number(process.env.IA_LOCAL_TIMEOUT_MS) || 120000;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let resposta;
  try {
    resposta = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        model: modelo,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        stream: false,
        ...(ollamaCloud ? {} : { format: 'json' }),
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
        ? 'O servidor Ollama demorou demais para responder.'
        : 'Nao foi possivel conectar ao servidor Ollama configurado.',
      err.message
    );
  } finally {
    clearTimeout(timer);
  }

  if (!resposta.ok) {
    console.error(`O servidor Ollama respondeu HTTP ${resposta.status}.`);
    throw new IAIndisponivelError(
      'O servidor Ollama retornou um erro. Verifique se o modelo esta instalado.',
      `HTTP ${resposta.status}`
    );
  }

  let dados;
  try {
    dados = await resposta.json();
  } catch {
    throw new IAIndisponivelError('Resposta invalida do servidor Ollama.');
  }

  const texto = dados?.message?.content;
  if (!texto) {
    throw new IAIndisponivelError('O servidor Ollama nao devolveu conteudo.');
  }

  try {
    return validar(extrairJSON(texto));
  } catch (err) {
    console.error('Resposta do servidor Ollama fora do formato esperado:', err.message);
    throw new IAIndisponivelError('A resposta do servidor Ollama veio em formato inesperado.', err.message);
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
