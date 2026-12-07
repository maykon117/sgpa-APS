const criarCrudController = require('./genericCrudFactory');

// US03 - CRUD de projetos
module.exports = criarCrudController({
  tabela: 'projetos',
  camposObrigatorios: ['nome'],
  camposPermitidos: [
    'nome',
    'descricao',
    'tecnologias',
    'data_inicio',
    'data_fim',
    'link',
    'github_url',
    'image_url',
  ],
});
