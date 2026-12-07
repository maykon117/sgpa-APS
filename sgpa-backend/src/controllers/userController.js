const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { erroValidacao, campoObrigatorio, emailValido } = require('../utils/validate');

const PAPEIS_VALIDOS = ['aluno', 'professor', 'administrador', 'coordenacao'];
const SALT_ROUNDS = 10;

/**
 * US08 - Gerenciamento de Usuarios pelo Administrador
 * GET /api/usuarios
 * Lista todos os usuarios cadastrados (acesso: administrador).
 */
async function listarUsuarios(req, res, next) {
  try {
    const { papel, ativo } = req.query;
    const condicoes = [];
    const valores = [];

    if (papel) {
      valores.push(papel);
      condicoes.push(`papel = $${valores.length}`);
    }
    if (ativo !== undefined) {
      valores.push(ativo === 'true');
      condicoes.push(`ativo = $${valores.length}`);
    }

    const where = condicoes.length ? `WHERE ${condicoes.join(' AND ')}` : '';
    const resultado = await pool.query(
      `SELECT id, nome, email, papel, ativo, avatar_url, criado_em FROM usuarios ${where} ORDER BY nome ASC`,
      valores
    );
    return res.json(resultado.rows);
  } catch (err) {
    return next(err);
  }
}

/**
 * US08 - Editar papel do usuario
 * PATCH /api/usuarios/:id/papel
 */
async function atualizarPapel(req, res, next) {
  try {
    const { papel } = req.body;
    if (!PAPEIS_VALIDOS.includes(papel)) {
      throw erroValidacao(`Papel invalido. Use um de: ${PAPEIS_VALIDOS.join(', ')}.`);
    }

    const resultado = await pool.query(
      `UPDATE usuarios SET papel = $1, atualizado_em = now() WHERE id = $2
       RETURNING id, nome, email, papel, ativo, avatar_url`,
      [papel, req.params.id]
    );

    if (resultado.rowCount === 0) {
      return res.status(404).json({ erro: 'Usuario nao encontrado.' });
    }
    return res.json(resultado.rows[0]);
  } catch (err) {
    return next(err);
  }
}

/**
 * US08 - Ativar/desativar usuario
 * PATCH /api/usuarios/:id/status
 */
async function atualizarStatus(req, res, next) {
  try {
    const { ativo } = req.body;
    if (typeof ativo !== 'boolean') {
      throw erroValidacao('O campo "ativo" deve ser um booleano (true/false).');
    }

    // Impede que o administrador desative a si mesmo por engano.
    if (req.params.id === req.user.id && ativo === false) {
      throw erroValidacao('Voce nao pode desativar sua propria conta de administrador.');
    }

    const resultado = await pool.query(
      `UPDATE usuarios SET ativo = $1, atualizado_em = now() WHERE id = $2
       RETURNING id, nome, email, papel, ativo, avatar_url`,
      [ativo, req.params.id]
    );

    if (resultado.rowCount === 0) {
      return res.status(404).json({ erro: 'Usuario nao encontrado.' });
    }
    return res.json(resultado.rows[0]);
  } catch (err) {
    return next(err);
  }
}

/**
 * RF23 - Administrador edita dados basicos do usuario (nome, e-mail).
 * PATCH /api/usuarios/:id
 * Para papel e ativo, ver atualizarPapel/atualizarStatus (endpoints
 * dedicados, ja existentes, que continuam funcionando como antes).
 */
async function atualizarDadosUsuario(req, res, next) {
  try {
    const { nome, email } = req.body;
    const campos = [];
    const valores = [];

    if (nome !== undefined) {
      if (!campoObrigatorio(nome)) throw erroValidacao('Nome nao pode ser vazio.');
      valores.push(nome.trim());
      campos.push(`nome = $${valores.length}`);
    }
    if (email !== undefined) {
      if (!emailValido(email)) throw erroValidacao('E-mail em formato invalido.');
      valores.push(email.trim().toLowerCase());
      campos.push(`email = $${valores.length}`);
    }

    if (campos.length === 0) {
      throw erroValidacao('Informe ao menos um campo (nome ou email) para atualizar.');
    }

    valores.push(req.params.id);
    const resultado = await pool.query(
      `UPDATE usuarios SET ${campos.join(', ')}, atualizado_em = now() WHERE id = $${valores.length}
       RETURNING id, nome, email, papel, ativo, avatar_url`,
      valores
    );

    if (resultado.rowCount === 0) {
      return res.status(404).json({ erro: 'Usuario nao encontrado.' });
    }
    return res.json(resultado.rows[0]);
  } catch (err) {
    return next(err);
  }
}

/**
 * RF23 - Administrador cria um novo usuario (aluno, professor,
 * administrador ou coordenacao), sem depender do auto-cadastro publico
 * (que sempre cria como 'aluno' — ver authController.cadastrar).
 * POST /api/usuarios
 */
async function criarUsuarioAdmin(req, res, next) {
  try {
    const { nome, email, senha, papel, matricula, curso, semestre } = req.body;

    if (!campoObrigatorio(nome) || !campoObrigatorio(email) || !campoObrigatorio(senha)) {
      throw erroValidacao('Nome, e-mail e senha sao obrigatorios.');
    }
    if (!emailValido(email)) {
      throw erroValidacao('E-mail em formato invalido.');
    }
    if (senha.length < 6) {
      throw erroValidacao('A senha deve ter ao menos 6 caracteres.');
    }
    if (!PAPEIS_VALIDOS.includes(papel)) {
      throw erroValidacao(`Papel invalido. Use um de: ${PAPEIS_VALIDOS.join(', ')}.`);
    }

    const senhaHash = await bcrypt.hash(senha, SALT_ROUNDS);

    const resultado = await pool.query(
      `INSERT INTO usuarios (nome, email, senha_hash, papel)
       VALUES ($1, $2, $3, $4)
       RETURNING id, nome, email, papel, ativo, avatar_url, criado_em`,
      [nome.trim(), email.trim().toLowerCase(), senhaHash, papel]
    );

    const usuario = resultado.rows[0];

    // Mesmo padrao do auto-cadastro: garante que o usuario ja tenha um
    // registro de perfil pronto para edicao, ja preenchido com o que o
    // administrador informou no formulario (matricula/curso/semestre).
    await pool.query(
      `INSERT INTO perfis (usuario_id, matricula, curso, semestre)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (usuario_id) DO UPDATE SET matricula = $2, curso = $3, semestre = $4`,
      [usuario.id, matricula || null, curso || null, semestre || null]
    );

    return res.status(201).json(usuario);
  } catch (err) {
    return next(err);
  }
}

/**
 * RF23 - Administrador exclui um usuario.
 * DELETE /api/usuarios/:id
 * O ON DELETE CASCADE do schema remove tambem perfil, experiencias,
 * projetos, cursos, certificados e habilidades desse usuario.
 */
async function excluirUsuario(req, res, next) {
  try {
    if (req.params.id === req.user.id) {
      throw erroValidacao('Voce nao pode excluir a propria conta enquanto esta logado.');
    }

    const resultado = await pool.query(`DELETE FROM usuarios WHERE id = $1 RETURNING id`, [req.params.id]);

    if (resultado.rowCount === 0) {
      return res.status(404).json({ erro: 'Usuario nao encontrado.' });
    }
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
}

/**
 * RF24 - Administrador edita dados academicos (perfil) de OUTRO usuario,
 * ex.: ao corrigir a matricula/curso/semestre cadastrados de um aluno.
 * PATCH /api/usuarios/:id/perfil
 */
async function atualizarPerfilDeUsuario(req, res, next) {
  try {
    const mapaCampos = { matricula: 'matricula', curso: 'curso', semestre: 'semestre' };

    const campos = [];
    const valores = [];
    for (const [chave, coluna] of Object.entries(mapaCampos)) {
      if (req.body[chave] !== undefined) {
        valores.push(req.body[chave]);
        campos.push(`${coluna} = $${valores.length}`);
      }
    }

    if (campos.length === 0) {
      throw erroValidacao('Informe ao menos um campo (matricula, curso ou semestre) para atualizar.');
    }

    // Garante que o perfil exista antes do UPDATE abaixo (usuario criado
    // via auto-cadastro sempre tem; por seguranca, cobre qualquer caso).
    await pool.query(
      `INSERT INTO perfis (usuario_id) VALUES ($1) ON CONFLICT (usuario_id) DO NOTHING`,
      [req.params.id]
    );

    valores.push(req.params.id);

    const atualizado = await pool.query(
      `UPDATE perfis SET ${campos.join(', ')}, atualizado_em = now() WHERE usuario_id = $${valores.length}
       RETURNING *`,
      valores
    );

    if (atualizado.rowCount === 0) {
      return res.status(404).json({ erro: 'Usuario nao encontrado.' });
    }
    return res.json(atualizado.rows[0]);
  } catch (err) {
    return next(err);
  }
}

/**
 * RF25/RF26 - Estatisticas gerais para o dashboard administrativo.
 * GET /api/usuarios/estatisticas
 */
async function estatisticasGerais(req, res, next) {
  try {
    const r = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM usuarios)::int AS total_usuarios,
        (SELECT COUNT(*) FROM usuarios WHERE papel = 'aluno')::int AS total_alunos,
        (SELECT COUNT(*) FROM usuarios WHERE papel = 'professor')::int AS total_professores,
        (SELECT COUNT(*) FROM projetos)::int AS total_projetos,
        (SELECT COUNT(*) FROM experiencias)::int AS total_experiencias
    `);
    return res.json(r.rows[0]);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  estatisticasGerais,
  listarUsuarios,
  atualizarPapel,
  atualizarStatus,
  atualizarDadosUsuario,
  atualizarPerfilDeUsuario,
  criarUsuarioAdmin,
  excluirUsuario,
};
