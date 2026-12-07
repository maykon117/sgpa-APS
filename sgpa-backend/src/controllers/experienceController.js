const criarCrudController = require('./genericCrudFactory');

// US03 - CRUD de experiencias profissionais e academicas
module.exports = criarCrudController({
  tabela: 'experiencias',
  camposObrigatorios: ['instituicao', 'cargo', 'data_inicio'],
  camposPermitidos: ['instituicao', 'cargo', 'tipo', 'data_inicio', 'data_fim', 'descricao'],
});
