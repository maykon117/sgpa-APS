const express = require('express');
const { autenticar } = require('../middleware/auth');
const { gerarMeuCurriculo, enviarPorEmail } = require('../controllers/resumeController');

const router = express.Router();
router.use(autenticar);

router.get('/me', gerarMeuCurriculo);      // US05 - RF13
router.post('/enviar-email', enviarPorEmail); // RF18

module.exports = router;
