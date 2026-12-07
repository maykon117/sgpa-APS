const express = require('express');
const { autenticar, autorizar } = require('../middleware/auth');
const {
  estatisticasGerais,
  listarUsuarios,
  atualizarPapel,
  atualizarStatus,
  atualizarDadosUsuario,
  atualizarPerfilDeUsuario,
  criarUsuarioAdmin,
  excluirUsuario,
} = require('../controllers/userController');

const router = express.Router();
router.use(autenticar, autorizar('administrador'));

router.get('/estatisticas', estatisticasGerais); // RF25/RF26
router.get('/', listarUsuarios);                 // US08 / RF23 (consulta)
router.post('/', criarUsuarioAdmin);             // RF23 (criacao)
router.patch('/:id', atualizarDadosUsuario);     // RF23 (edicao - nome/email)
router.patch('/:id/perfil', atualizarPerfilDeUsuario); // RF24 (edicao - matricula/curso/semestre)
router.patch('/:id/papel', atualizarPapel);      // US08 / RF24 (nivel de acesso)
router.patch('/:id/status', atualizarStatus);    // US08 (ativar/desativar)
router.delete('/:id', excluirUsuario);           // RF23 (exclusao)

module.exports = router;
