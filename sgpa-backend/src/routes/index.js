const express = require('express');

const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const profileRoutes = require('./profileRoutes');
const experienceRoutes = require('./experienceRoutes');
const projectRoutes = require('./projectRoutes');
const courseRoutes = require('./courseRoutes');
const certificateRoutes = require('./certificateRoutes');
const skillRoutes = require('./skillRoutes');
const searchRoutes = require('./searchRoutes');
const resumeRoutes = require('./resumeRoutes');
const aiRoutes = require('./aiRoutes');

const router = express.Router();

router.use('/auth', authRoutes);               // US01, US02
router.use('/usuarios', userRoutes);           // US08
router.use('/perfil', profileRoutes);          // US03
router.use('/experiencias', experienceRoutes); // US03
router.use('/projetos', projectRoutes);        // US03
router.use('/cursos', courseRoutes);           // US03
router.use('/certificados', certificateRoutes);// US03
router.use('/habilidades', skillRoutes);       // US03
router.use('/busca', searchRoutes);            // US05
router.use('/curriculo', resumeRoutes);        // US05
router.use('/ia', aiRoutes);

router.get('/', (req, res) => {
  res.json({ servico: 'SGPA API', status: 'ok' });
});

module.exports = router;
