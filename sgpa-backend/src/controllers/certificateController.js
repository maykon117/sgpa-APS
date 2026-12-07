const criarCrudController = require('./genericCrudFactory');

// US03 - CRUD de certificados
module.exports = criarCrudController({
  tabela: 'certificados',
  camposObrigatorios: ['nome', 'instituicao'],
  camposPermitidos: [
    'nome',
    'instituicao',
    'data_emissao',
    'carga_horaria',
    'url_comprovante',
    'codigo',
    'nome_arquivo',
  ],
});
