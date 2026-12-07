const express = require('express');
const { autenticar, autorizar } = require('../middleware/auth');
const { pesquisarAlunos, consultarPerfilDeAluno } = require('../controllers/searchController');

const router = express.Router();
router.use(autenticar, autorizar('professor', 'administrador', 'coordenacao'));

router.get('/alunos', pesquisarAlunos);        // US05 - RF11
router.get('/alunos/:id', consultarPerfilDeAluno); // US05 - RF10

module.exports = router;
