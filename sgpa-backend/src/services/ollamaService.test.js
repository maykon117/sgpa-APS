const assert = require('node:assert/strict');
const test = require('node:test');
const { gerarJSON, IAIndisponivelError } = require('./ollamaService');

test('envia a solicitacao JSON ao Ollama local e valida a resposta', async (t) => {
  const fetchOriginal = global.fetch;
  const modeloOriginal = process.env.OLLAMA_MODEL;
  const baseUrlOriginal = process.env.OLLAMA_BASE_URL;
  const tokenOriginal = process.env.OLLAMA_BEARER_TOKEN;
  process.env.OLLAMA_MODEL = 'qwen2.5:0.5b';
  t.after(() => {
    global.fetch = fetchOriginal;
    if (modeloOriginal === undefined) delete process.env.OLLAMA_MODEL;
    else process.env.OLLAMA_MODEL = modeloOriginal;
    if (baseUrlOriginal === undefined) delete process.env.OLLAMA_BASE_URL;
    else process.env.OLLAMA_BASE_URL = baseUrlOriginal;
    if (tokenOriginal === undefined) delete process.env.OLLAMA_BEARER_TOKEN;
    else process.env.OLLAMA_BEARER_TOKEN = tokenOriginal;
  });

  global.fetch = async (url, opcoes) => {
    assert.equal(url, 'http://127.0.0.1:11434/api/chat');
    assert.equal(opcoes.headers.Authorization, undefined);
    const corpo = JSON.parse(opcoes.body);
    assert.equal(corpo.model, 'qwen2.5:0.5b');
    assert.equal(corpo.format, 'json');
    assert.equal(corpo.options.num_ctx, 2048);
    return {
      ok: true,
      json: async () => ({ message: { content: '{"resposta":"Pronto."}' } }),
    };
  };

  const resultado = await gerarJSON({
    systemPrompt: 'Responda em JSON.',
    userPrompt: 'Teste local.',
    validar: (valor) => valor,
  });

  assert.deepEqual(resultado, { resposta: 'Pronto.' });
});

test('usa o endpoint remoto e o token bearer configurados', async (t) => {
  const fetchOriginal = global.fetch;
  const baseUrlOriginal = process.env.OLLAMA_BASE_URL;
  const tokenOriginal = process.env.OLLAMA_BEARER_TOKEN;
  process.env.OLLAMA_BASE_URL = 'https://ollama.example.test/';
  process.env.OLLAMA_BEARER_TOKEN = 'token-de-teste';
  t.after(() => {
    global.fetch = fetchOriginal;
    if (baseUrlOriginal === undefined) delete process.env.OLLAMA_BASE_URL;
    else process.env.OLLAMA_BASE_URL = baseUrlOriginal;
    if (tokenOriginal === undefined) delete process.env.OLLAMA_BEARER_TOKEN;
    else process.env.OLLAMA_BEARER_TOKEN = tokenOriginal;
  });

  global.fetch = async (url, opcoes) => {
    assert.equal(url, 'https://ollama.example.test/api/chat');
    assert.equal(opcoes.headers.Authorization, 'Bearer token-de-teste');
    return {
      ok: true,
      json: async () => ({ message: { content: '{"resposta":"Pronto."}' } }),
    };
  };

  const resultado = await gerarJSON({
    systemPrompt: 'Responda em JSON.',
    userPrompt: 'Teste remoto.',
    validar: (valor) => valor,
  });

  assert.deepEqual(resultado, { resposta: 'Pronto.' });
});

test('na API cloud da Ollama nao solicita formato estruturado', async (t) => {
  const fetchOriginal = global.fetch;
  const baseUrlOriginal = process.env.OLLAMA_BASE_URL;
  const tokenOriginal = process.env.OLLAMA_BEARER_TOKEN;
  const modeloOriginal = process.env.OLLAMA_MODEL;
  process.env.OLLAMA_BASE_URL = 'https://ollama.com';
  process.env.OLLAMA_BEARER_TOKEN = 'token-de-teste';
  process.env.OLLAMA_MODEL = 'gemma4:31b';
  t.after(() => {
    global.fetch = fetchOriginal;
    if (baseUrlOriginal === undefined) delete process.env.OLLAMA_BASE_URL;
    else process.env.OLLAMA_BASE_URL = baseUrlOriginal;
    if (tokenOriginal === undefined) delete process.env.OLLAMA_BEARER_TOKEN;
    else process.env.OLLAMA_BEARER_TOKEN = tokenOriginal;
    if (modeloOriginal === undefined) delete process.env.OLLAMA_MODEL;
    else process.env.OLLAMA_MODEL = modeloOriginal;
  });

  global.fetch = async (url, opcoes) => {
    assert.equal(url, 'https://ollama.com/api/chat');
    assert.equal(opcoes.headers.Authorization, 'Bearer token-de-teste');
    const corpo = JSON.parse(opcoes.body);
    assert.equal(corpo.model, 'gemma4:31b');
    assert.equal(corpo.format, undefined);
    return {
      ok: true,
      json: async () => ({ message: { content: '{"resposta":"Pronto."}' } }),
    };
  };

  const resultado = await gerarJSON({
    systemPrompt: 'Responda em JSON.',
    userPrompt: 'Teste cloud.',
    validar: (valor) => valor,
  });

  assert.deepEqual(resultado, { resposta: 'Pronto.' });
});

test('informa falha quando o Ollama local nao esta disponivel', async (t) => {
  const fetchOriginal = global.fetch;
  t.after(() => {
    global.fetch = fetchOriginal;
  });
  global.fetch = async () => {
    throw new TypeError('connection refused');
  };

  await assert.rejects(
    gerarJSON({
      systemPrompt: 'Responda em JSON.',
      userPrompt: 'Teste local.',
      validar: (valor) => valor,
    }),
    IAIndisponivelError
  );
});
