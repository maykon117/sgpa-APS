const { montarPerfilCompleto } = require('./profileController');

/**
 * Gera sugestões de perfil e habilidades usando os dados do perfil analisado.
 * A implementação usa regras e palavras-chave, sem alterar os dados automaticamente.
 */

const TAMANHO_MINIMO_DESCRICAO = 40;

const CAMPOS_PERFIL_OBRIGATORIOS = [
  { campo: 'curso', rotulo: 'Curso' },
  { campo: 'instituicao', rotulo: 'Instituicao' },
  { campo: 'biografia', rotulo: 'Biografia' },
];

/** Gera sugestões para completar campos e descrições do perfil. */
function montarSugestoesPerfil(dados) {
  const sugestoes = [];

  for (const { campo, rotulo } of CAMPOS_PERFIL_OBRIGATORIOS) {
    const valor = dados.perfil ? dados.perfil[campo] : null;
    if (!valor || String(valor).trim() === '') {
      sugestoes.push({
        origem: `perfil.${campo}`,
        motivo: `O campo "${rotulo}" esta vazio.`,
        sugestao: `Preencha o campo "${rotulo}" para completar o perfil.`,
      });
    }
  }

  dados.experiencias.forEach((exp) => {
    const tamanho = (exp.descricao || '').trim().length;
    if (tamanho < TAMANHO_MINIMO_DESCRICAO) {
      sugestoes.push({
        origem: `experiencia:${exp.id}`,
        motivo: `A descricao tem ${tamanho} caracteres (minimo recomendado: ${TAMANHO_MINIMO_DESCRICAO}).`,
        sugestao: `Detalhar melhor as atividades e resultados na experiencia em "${exp.instituicao} - ${exp.cargo}".`,
      });
    }
  });

  dados.projetos.forEach((proj) => {
    const tamanho = (proj.descricao || '').trim().length;
    if (tamanho < TAMANHO_MINIMO_DESCRICAO) {
      sugestoes.push({
        origem: `projeto:${proj.id}`,
        motivo: `A descricao tem ${tamanho} caracteres (minimo recomendado: ${TAMANHO_MINIMO_DESCRICAO}).`,
        sugestao: `Descrever melhor o objetivo e o resultado do projeto "${proj.nome}".`,
      });
    }
  });

  return sugestoes;
}

// Dicionario simples de habilidades associadas a palavras-chave comuns em
// descricoes de experiencias/projetos. Base minima para a primeira versao;
// pode ser expandida sem alterar o restante do fluxo.
const DICIONARIO_HABILIDADES = {
  javascript: ['JavaScript'],
  typescript: ['TypeScript'],
  react: ['React'],
  node: ['Node.js'],
  express: ['Express'],
  postgres: ['PostgreSQL'],
  sql: ['SQL'],
  python: ['Python'],
  java: ['Java'],
  docker: ['Docker'],
  git: ['Git'],
  lideranca: ['Lideranca'],
  'gestao de projetos': ['Gestao de Projetos'],
  figma: ['Figma'],
  api: ['Desenvolvimento de APIs'],
};

function extrairHabilidadesDoTexto(texto) {
  const encontrado = new Set();
  const textoLower = (texto || '').toLowerCase();
  for (const [palavraChave, habilidades] of Object.entries(DICIONARIO_HABILIDADES)) {
    if (textoLower.includes(palavraChave)) {
      habilidades.forEach((h) => encontrado.add(h));
    }
  }
  return [...encontrado];
}

/** Gera sugestões de habilidades relacionadas às experiências e projetos. */
function montarSugestoesHabilidades(dados) {
  const jaPossui = new Set(dados.habilidades.map((h) => h.nome.toLowerCase()));
  const sugestoesPorHabilidade = new Map();

  const registrarSugestoes = (texto, origemTipo, origemId, origemLabel) => {
    const habilidades = extrairHabilidadesDoTexto(texto);
    habilidades.forEach((hab) => {
      if (jaPossui.has(hab.toLowerCase())) return;
      if (!sugestoesPorHabilidade.has(hab)) {
        sugestoesPorHabilidade.set(hab, { habilidade: hab, origens: [] });
      }
      sugestoesPorHabilidade.get(hab).origens.push({
        tipo: origemTipo,
        id: origemId,
        motivo: `Sugerida a partir do(a) ${origemTipo} "${origemLabel}".`,
      });
    });
  };

  dados.experiencias.forEach((exp) =>
    registrarSugestoes(`${exp.cargo} ${exp.descricao || ''}`, 'experiencia', exp.id, `${exp.cargo} em ${exp.instituicao}`)
  );
  dados.projetos.forEach((proj) =>
    registrarSugestoes(`${proj.nome} ${proj.descricao || ''} ${proj.tecnologias || ''}`, 'projeto', proj.id, proj.nome)
  );

  return [...sugestoesPorHabilidade.values()];
}

async function carregarDadosOu404(usuarioId, res) {
  const dados = await montarPerfilCompleto(usuarioId);
  if (!dados) {
    res.status(404).json({ erro: 'Usuario nao encontrado.' });
    return null;
  }
  return dados;
}

/** GET /api/ia/sugestoes-perfil */
async function sugerirMelhoriasPerfil(req, res, next) {
  try {
    const dados = await carregarDadosOu404(req.user.id, res);
    if (!dados) return;

    const sugestoes = montarSugestoesPerfil(dados);
    return res.json({
      total: sugestoes.length,
      sugestoes,
      observacao: 'Sugestoes com base nas informacoes registradas no seu perfil.',
    });
  } catch (err) {
    return next(err);
  }
}

/** GET /api/ia/sugestoes-habilidades */
async function sugerirHabilidades(req, res, next) {
  try {
    const dados = await carregarDadosOu404(req.user.id, res);
    if (!dados) return;

    const sugestoes = montarSugestoesHabilidades(dados);
    return res.json({
      total: sugestoes.length,
      sugestoes,
      observacao: 'Sugestoes relacionadas as experiencias e projetos do seu perfil.',
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * RF21 - Professor utiliza IA como apoio a analise das informacoes de um
 * aluno especifico. Somente leitura: o professor nunca altera o perfil do
 * aluno a partir daqui, e nada aqui e uma avaliacao de desempenho.
 * GET /api/ia/sugestoes-aluno/:id
 * Acesso: professor, administrador, coordenacao.
 */
async function sugerirParaProfessor(req, res, next) {
  try {
    const dados = await carregarDadosOu404(req.params.id, res);
    if (!dados) return;
    if (dados.usuario.papel !== 'aluno') {
      return res.status(404).json({ erro: 'Aluno nao encontrado.' });
    }

    return res.json({
      aluno: { id: dados.usuario.id, nome: dados.usuario.nome },
      sugestoesPerfil: montarSugestoesPerfil(dados),
      sugestoesHabilidades: montarSugestoesHabilidades(dados),
      observacao: 'Sugestoes relacionadas as informacoes registradas no perfil.',
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { sugerirMelhoriasPerfil, sugerirHabilidades, sugerirParaProfessor };
