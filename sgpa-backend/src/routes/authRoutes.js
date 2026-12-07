const express = require('express');
const {
  cadastrar,
  login,
  logout,
  me,
  atualizarMinhaConta,
  alterarMinhaSenha,
} = require('../controllers/authController');
const { autenticar } = require('../middleware/auth');

const router = express.Router();

router.post('/cadastro', cadastrar); // US01
router.post('/login', login);        // US02
router.post('/logout', autenticar, logout); // US02
router.get('/me', autenticar, me);
router.put('/me', autenticar, atualizarMinhaConta);       // autoatendimento: nome/email
router.put('/me/senha', autenticar, alterarMinhaSenha);   // autoatendimento: trocar senha

module.exports = router;
