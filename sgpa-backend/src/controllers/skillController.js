const criarCrudController = require('./genericCrudFactory');

// US03 - Gerenciamento de habilidades tecnicas (CRUD)
module.exports = criarCrudController({
  tabela: 'habilidades',
  camposObrigatorios: ['nome'],
  camposPermitidos: ['nome', 'nivel', 'categoria'],
});
