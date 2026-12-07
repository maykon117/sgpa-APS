const pool = require('../config/db');
const { montarPerfilCompleto } = require('./profileController');

/**
 * US05 - Pesquisa de alunos por nome/matricula, curso, semestre,
 * habilidades ou experiencias.
 * GET /api/busca/alunos?busca=&curso=&semestre=&habilidade=&experiencia=
 * Sem nenhum parametro, retorna todos os alunos (usado pelo frontend para
 * popular a tela de consulta do professor de uma vez, que entao filtra
 * localmente — ver sgpa-frontend/src/pages/Alunos.tsx).
 * Acesso: professor, administrador, coordenacao.
 */
async function pesquisarAlunos(req, res, next) {
  try {
    const { busca, curso, semestre, habilidade, experiencia } = req.query;

    const condicoes = [`u.papel = 'aluno'`];
    const valores = [];

    if (busca) {
      valores.push(`%${busca}%`);
      condicoes.push(`(u.nome ILIKE $${valores.length} OR p.matricula ILIKE $${valores.length})`);
    }
    if (curso) {
      valores.push(`%${curso}%`);
      condicoes.push(`p.curso ILIKE $${valores.length}`);
    }
    if (semestre) {
      valores.push(Number(semestre));
      condicoes.push(`p.semestre = $${valores.length}`);
    }
    if (habilidade) {
      valores.push(`%${habilidade}%`);
      condicoes.push(`EXISTS (
        SELECT 1 FROM habilidades h
        WHERE h.usuario_id = u.id AND h.nome ILIKE $${valores.length}
      )`);
    }
    if (experiencia) {
      valores.push(`%${experiencia}%`);
      condicoes.push(`EXISTS (
        SELECT 1 FROM experiencias e
        WHERE e.usuario_id = u.id
          AND (e.cargo ILIKE $${valores.length} OR e.instituicao ILIKE $${valores.length} OR e.descricao ILIKE $${valores.length})
      )`);
    }

    const query = `
      SELECT
        u.id, u.nome, u.email, u.avatar_url,
        p.curso, p.instituicao, p.matricula, p.semestre,
        (SELECT COUNT(*) FROM experiencias e WHERE e.usuario_id = u.id)::int AS total_experiencias,
        (SELECT COUNT(*) FROM projetos pr WHERE pr.usuario_id = u.id)::int AS total_projetos,
        (SELECT COUNT(*) FROM habilidades h WHERE h.usuario_id = u.id)::int AS total_habilidades
      FROM usuarios u
      LEFT JOIN perfis p ON p.usuario_id = u.id
      WHERE ${condicoes.join(' AND ')}
      ORDER BY u.nome ASC
      LIMIT 200
    `;

    const resultado = await pool.query(query, valores);
    return res.json(resultado.rows);
  } catch (err) {
    return next(err);
  }
}

/**
 * US05 - Consulta de perfis por professores e administradores
 * GET /api/busca/alunos/:id
 * Acesso: professor, administrador, coordenacao.
 */
async function consultarPerfilDeAluno(req, res, next) {
  try {
    const perfilCompleto = await montarPerfilCompleto(req.params.id);
    if (!perfilCompleto || perfilCompleto.usuario.papel !== 'aluno') {
      return res.status(404).json({ erro: 'Aluno nao encontrado.' });
    }
    return res.json(perfilCompleto);
  } catch (err) {
    return next(err);
  }
}

module.exports = { pesquisarAlunos, consultarPerfilDeAluno };
