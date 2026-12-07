const express = require('express');
const { autenticar, autorizar } = require('../middleware/auth');
const {
  sugerirMelhoriasPerfil,
  sugerirHabilidades,
  sugerirParaProfessor,
} = require('../controllers/aiController');

const {
  analisarMeuPerfil,
  analisarAluno,
  conversarSobreAluno,
  perguntarSobreAluno,
  melhorarMinhaBiografia,
} = require('../controllers/aiProfileAssistantController');

const router = express.Router();
router.use(autenticar);

// Sugestoes sobre o proprio perfil, restritas a alunos.
router.get('/sugestoes-perfil', autorizar('aluno'), sugerirMelhoriasPerfil);
router.get('/sugestoes-habilidades', autorizar('aluno'), sugerirHabilidades);

// RF21 - apoio de IA para o professor analisar um aluno especifico.
router.get(
  '/sugestoes-aluno/:id',
  autorizar('professor', 'administrador', 'coordenacao'),
  sugerirParaProfessor
);

// Analise generativa do perfil.
router.get('/perfil/analise', autorizar('aluno'), analisarMeuPerfil);
router.post('/perfil/biografia/melhorar', autorizar('aluno'), melhorarMinhaBiografia);
router.get('/alunos/:id/analise', autorizar('professor', 'administrador', 'coordenacao'), analisarAluno);
router.post('/alunos/:id/chat', autorizar('professor', 'administrador', 'coordenacao'), conversarSobreAluno);
router.post('/alunos/:id/perguntar', autorizar('professor', 'administrador', 'coordenacao'), perguntarSobreAluno);

module.exports = router;
