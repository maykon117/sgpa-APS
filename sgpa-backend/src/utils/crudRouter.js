const express = require('express');
const { autenticar } = require('../middleware/auth');

/**
 * Monta as rotas REST padrao (list/get/create/update/delete) para um
 * controller gerado por genericCrudFactory. Todas exigem autenticacao;
 * a propria query SQL do controller ja restringe pelo usuario_id.
 */
function criarRotasCrud(controller) {
  const router = express.Router();
  router.use(autenticar);

  router.get('/', controller.listar);
  router.get('/:id', controller.buscarPorId);
  router.post('/', controller.criar);
  router.put('/:id', controller.atualizar);
  router.delete('/:id', controller.excluir);

  return router;
}

module.exports = criarRotasCrud;
