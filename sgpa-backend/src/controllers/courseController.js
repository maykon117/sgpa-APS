const criarCrudController = require('./genericCrudFactory');

// US03 - CRUD de cursos
module.exports = criarCrudController({
  tabela: 'cursos',
  camposObrigatorios: ['nome', 'instituicao'],
  camposPermitidos: ['nome', 'instituicao', 'carga_horaria', 'data_inicio', 'data_fim', 'descricao'],
});
