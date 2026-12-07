const assert = require('node:assert/strict');
const test = require('node:test');
const {
  ehPedidoDeAprofundamento,
  respostaChatPorRegras,
} = require('./aiProfileAssistantController');

test('identifica o pedido inicial de aprofundamento da conversa', () => {
  assert.equal(ehPedidoDeAprofundamento('O que vale aprofundar numa conversa com o aluno?'), true);
  assert.equal(ehPedidoDeAprofundamento('Quais competências estão registradas?'), false);
});

test('sugere uma pergunta baseada em um projeto do perfil', () => {
  const resposta = respostaChatPorRegras('O que vale aprofundar numa conversa com o aluno?', {
    perfil: { curso: 'Engenharia de Software' },
    projetos: [{ nome: 'Projeto de Extensão', descricao: '', tecnologias: [] }],
    experiencias: [],
    habilidades: [],
    cursos: [],
    certificados: [],
  });

  assert.match(resposta.resposta, /Projeto de Extensão/);
  assert.match(resposta.resposta, /contribuição/);
  assert.doesNotMatch(resposta.resposta, /o que você gostaria de aprender/i);
});

test('responde sobre contribuição usando apenas dados do projeto', () => {
  const resposta = respostaChatPorRegras(
    'Qual foi sua contribuição nesse projeto e o que você aprendeu ao desenvolvê-lo?',
    {
      perfil: {},
      projetos: [{
        nome: 'Plataforma Acessível de Oportunidades',
        descricao: 'Plataforma para conectar candidatos e empresas.',
        tecnologias: ['React'],
      }],
      experiencias: [],
      habilidades: [],
      cursos: [],
      certificados: [],
    },
    [
      { role: 'assistant', content: 'Você pode perguntar sobre Plataforma Acessível de Oportunidades: “Qual foi sua contribuição nesse projeto e o que você aprendeu ao desenvolvê-lo?”' },
    ]
  );

  assert.match(resposta.resposta, /Plataforma para conectar candidatos e empresas/);
  assert.match(resposta.resposta, /confirmar isso com ele/);
  assert.doesNotMatch(resposta.resposta, /engenharia de software/i);
});

test('resolve “qual?” com a pergunta sugerida no histórico', () => {
  const resposta = respostaChatPorRegras('qual?', {
    perfil: {},
    projetos: [{ nome: 'Projeto A', descricao: '', tecnologias: [] }],
    experiencias: [],
    habilidades: [],
    cursos: [],
    certificados: [],
  }, [
    { role: 'assistant', content: 'Você pode perguntar sobre Projeto A: “Qual foi sua contribuição nesse projeto e o que você aprendeu ao desenvolvê-lo?”' },
    { role: 'user', content: 'Qual foi sua contribuição nesse projeto e o que você aprendeu ao desenvolvê-lo?' },
    { role: 'assistant', content: 'Aqui está uma pergunta para achar mais informações: qual?' },
  ]);

  assert.match(resposta.resposta, /Qual foi sua contribuição nesse projeto/);
  assert.doesNotMatch(resposta.resposta, /Aqui está uma pergunta/);
});
