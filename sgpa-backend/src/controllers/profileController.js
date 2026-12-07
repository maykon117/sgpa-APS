const pool = require('../config/db');
const { erroValidacao } = require('../utils/validate');

const CAMPOS_PERFIL = ['curso', 'instituicao', 'biografia', 'telefone', 'cidade', 'matricula', 'semestre', 'linkedin_url', 'github_url'];

/**
 * US03 - Gestao de Perfil (dados basicos do perfil academico/profissional)
 * GET /api/perfil/me
 */
async function buscarMeuPerfil(req, res, next) {
  try {
    const resultado = await pool.query(
      `SELECT p.*, u.nome, u.email
       FROM perfis p
       JOIN usuarios u ON u.id = p.usuario_id
       WHERE p.usuario_id = $1`,
      [req.user.id]
    );
    if (resultado.rowCount === 0) {
      return res.status(404).json({ erro: 'Perfil nao encontrado.' });
    }
    return res.json(resultado.rows[0]);
  } catch (err) {
    return next(err);
  }
}

/**
 * US03 - Atualizar dados do perfil (curso, instituicao, biografia, etc.)
 * PUT /api/perfil/me
 */
async function atualizarMeuPerfil(req, res, next) {
  try {
    const campos = Object.keys(req.body).filter((c) => CAMPOS_PERFIL.includes(c));
    if (campos.length === 0) {
      throw erroValidacao('Nenhum campo valido enviado para atualizacao.');
    }

    const setClause = campos.map((campo, i) => `${campo} = $${i + 2}`).join(', ');
    const valores = campos.map((campo) => req.body[campo]);

    const resultado = await pool.query(
      `UPDATE perfis SET ${setClause}, atualizado_em = now()
       WHERE usuario_id = $1
       RETURNING *`,
      [req.user.id, ...valores]
    );

    if (resultado.rowCount === 0) {
      // caso raro: usuario existe mas o registro de perfil nao foi criado no cadastro
      const criado = await pool.query(
        `INSERT INTO perfis (usuario_id, ${campos.join(', ')})
         VALUES ($1, ${campos.map((_, i) => `$${i + 2}`).join(', ')})
         RETURNING *`,
        [req.user.id, ...valores]
      );
      return res.json(criado.rows[0]);
    }

    return res.json(resultado.rows[0]);
  } catch (err) {
    return next(err);
  }
}

/**
 * US03 (US05 quando usado por professor/administrador via searchController)
 * Monta o perfil completo e consolidado de um usuario: dados pessoais,
 * perfil, experiencias, projetos, cursos, certificados e habilidades.
 * Reutilizada tanto para "visualizar meu perfil completo" quanto para a
 * consulta de perfis por professores/administradores (US05).
 */
async function montarPerfilCompleto(usuarioId) {
  const [usuario, perfil, experiencias, projetos, cursos, certificados, habilidades] = await Promise.all([
    pool.query('SELECT id, nome, email, papel, avatar_url, criado_em FROM usuarios WHERE id = $1', [usuarioId]),
    pool.query('SELECT * FROM perfis WHERE usuario_id = $1', [usuarioId]),
    pool.query('SELECT * FROM experiencias WHERE usuario_id = $1 ORDER BY data_inicio DESC', [usuarioId]),
    pool.query('SELECT * FROM projetos WHERE usuario_id = $1 ORDER BY criado_em DESC', [usuarioId]),
    pool.query('SELECT * FROM cursos WHERE usuario_id = $1 ORDER BY data_inicio DESC', [usuarioId]),
    pool.query('SELECT * FROM certificados WHERE usuario_id = $1 ORDER BY data_emissao DESC', [usuarioId]),
    pool.query('SELECT * FROM habilidades WHERE usuario_id = $1 ORDER BY nome ASC', [usuarioId]),
  ]);

  if (usuario.rowCount === 0) {
    return null;
  }

  return {
    usuario: usuario.rows[0],
    perfil: perfil.rows[0] || null,
    experiencias: experiencias.rows,
    projetos: projetos.rows,
    cursos: cursos.rows,
    certificados: certificados.rows,
    habilidades: habilidades.rows,
  };
}

/**
 * US03 - Visualizacao do perfil completo (proprio usuario)
 * GET /api/perfil/me/completo
 */
async function buscarMeuPerfilCompleto(req, res, next) {
  try {
    const perfilCompleto = await montarPerfilCompleto(req.user.id);
    if (!perfilCompleto) {
      return res.status(404).json({ erro: 'Usuario nao encontrado.' });
    }
    return res.json(perfilCompleto);
  } catch (err) {
    return next(err);
  }
}

/**
 * US03 - Dashboard com resumo/completude do perfil
 * GET /api/perfil/me/dashboard
 */
async function buscarDashboard(req, res, next) {
  try {
    const perfilCompleto = await montarPerfilCompleto(req.user.id);
    if (!perfilCompleto) {
      return res.status(404).json({ erro: 'Usuario nao encontrado.' });
    }

    const { perfil, experiencias, projetos, cursos, certificados, habilidades } = perfilCompleto;

    const camposPerfil = ['curso', 'instituicao', 'biografia', 'telefone', 'cidade'];
    const camposPreenchidos = camposPerfil.filter((c) => perfil && perfil[c]);
    const percentualPerfil = Math.round((camposPreenchidos.length / camposPerfil.length) * 100);

    const resumo = {
      totalExperiencias: experiencias.length,
      totalProjetos: projetos.length,
      totalCursos: cursos.length,
      totalCertificados: certificados.length,
      totalHabilidades: habilidades.length,
      percentualCamposPerfilPreenchidos: percentualPerfil,
      camposPerfilFaltantes: camposPerfil.filter((c) => !(perfil && perfil[c])),
    };

    return res.json(resumo);
  } catch (err) {
    return next(err);
  }
}

/**
 * RF19 - Aluno adiciona/atualiza sua foto de perfil.
 * PUT /api/perfil/me/foto
 * Body: { avatarUrl: string | null }  (Data URL em base64, ou null para remover)
 *
 * Observação: por enquanto a foto é armazenada como texto (base64) na
 * própria coluna `usuarios.avatar_url`. Isso funciona para a primeira
 * versão, mas não é ideal para fotos grandes/alto volume de usuários —
 * migrar para um serviço de armazenamento de arquivos (ex.: S3, disco
 * local servido por CDN) é uma melhoria natural para uma próxima versão.
 */
async function atualizarMinhaFoto(req, res, next) {
  try {
    const { avatarUrl } = req.body;

    if (avatarUrl !== null && typeof avatarUrl !== 'string') {
      throw erroValidacao('avatarUrl deve ser uma string (Data URL) ou null.');
    }
    // Limite defensivo (~2MB em base64) para não estourar o banco com uma
    // única foto muito grande, já que não há redimensionamento no servidor.
    if (avatarUrl && avatarUrl.length > 3_000_000) {
      throw erroValidacao('Imagem muito grande. Envie uma foto de até 2MB.');
    }

    const resultado = await pool.query(
      `UPDATE usuarios SET avatar_url = $1, atualizado_em = now() WHERE id = $2
       RETURNING id, nome, email, papel, avatar_url`,
      [avatarUrl, req.user.id]
    );

    if (resultado.rowCount === 0) {
      return res.status(404).json({ erro: 'Usuario nao encontrado.' });
    }
    return res.json(resultado.rows[0]);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  buscarMeuPerfil,
  atualizarMeuPerfil,
  atualizarMinhaFoto,
  buscarMeuPerfilCompleto,
  buscarDashboard,
  montarPerfilCompleto,
};
