const express = require('express');
const { autenticar } = require('../middleware/auth');
const {
  buscarMeuPerfil,
  atualizarMeuPerfil,
  atualizarMinhaFoto,
  buscarMeuPerfilCompleto,
  buscarDashboard,
} = require('../controllers/profileController');

const router = express.Router();
router.use(autenticar);

router.get('/me', buscarMeuPerfil);                 // US03
router.put('/me', atualizarMeuPerfil);               // US03
router.put('/me/foto', atualizarMinhaFoto);          // RF19
router.get('/me/completo', buscarMeuPerfilCompleto); // US03 - visualizacao do perfil completo
router.get('/me/dashboard', buscarDashboard);        // US03 - indicador de progresso no dashboard

module.exports = router;
