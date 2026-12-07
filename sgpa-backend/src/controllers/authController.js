const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { assinarToken } = require('../utils/jwt');
const { campoObrigatorio, emailValido, erroValidacao } = require('../utils/validate');

const SALT_ROUNDS = 10;

/**
 * US01 - Cadastro de Usuario (CRUD)
 * POST /api/auth/cadastro
 */
async function cadastrar(req, res, next) {
  try {
    const { nome, email, senha, papel } = req.body;

    if (!campoObrigatorio(nome) || !campoObrigatorio(email) || !campoObrigatorio(senha)) {
      throw erroValidacao('Nome, e-mail e senha sao obrigatorios.');
    }
    if (!emailValido(email)) {
      throw erroValidacao('E-mail em formato invalido.');
    }
    if (senha.length < 8) {
      throw erroValidacao('A senha deve ter ao menos 8 caracteres.');
    }

    // Por seguranca, o papel padrao de auto-cadastro e sempre 'aluno'.
    // Papeis privilegiados (professor, administrador, coordenacao) sao
    // atribuidos via US08 (gerenciamento de usuarios pelo administrador).
    const papelFinal = 'aluno';
    if (papel && papel !== 'aluno') {
      // nao bloqueia o cadastro, apenas ignora a tentativa de auto-elevacao
      console.warn(`Tentativa de cadastro com papel privilegiado ignorada para ${email}`);
    }

    const senhaHash = await bcrypt.hash(senha, SALT_ROUNDS);

    const resultado = await pool.query(
      `INSERT INTO usuarios (nome, email, senha_hash, papel)
       VALUES ($1, $2, $3, $4)
       RETURNING id, nome, email, papel, ativo, avatar_url, criado_em`,
      [nome.trim(), email.trim().toLowerCase(), senhaHash, papelFinal]
    );

    const usuario = resultado.rows[0];

    // Cria automaticamente um registro de perfil vazio (US03), pronto para edicao.
    await pool.query(
      `INSERT INTO perfis (usuario_id) VALUES ($1) ON CONFLICT (usuario_id) DO NOTHING`,
      [usuario.id]
    );

    const token = assinarToken({
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      papel: usuario.papel,
    });

    return res.status(201).json({ usuario, token });
  } catch (err) {
    return next(err);
  }
}

/**
 * US02 - Login do Usuario (Autenticacao)
 * POST /api/auth/login
 */
async function login(req, res, next) {
  try {
    const { email, senha } = req.body;

    if (!campoObrigatorio(email) || !campoObrigatorio(senha)) {
      throw erroValidacao('E-mail e senha sao obrigatorios.');
    }

    const resultado = await pool.query(
      `SELECT id, nome, email, senha_hash, papel, ativo, avatar_url FROM usuarios WHERE email = $1`,
      [email.trim().toLowerCase()]
    );

    // Mensagem generica propositalmente (nao revela se o e-mail existe).
    const credenciaisInvalidas = () => {
      const err = new Error('E-mail ou senha invalidos.');
      err.status = 401;
      return err;
    };

    if (resultado.rowCount === 0) {
      throw credenciaisInvalidas();
    }

    const usuario = resultado.rows[0];

    if (!usuario.ativo) {
      const err = new Error('Usuario desativado. Procure a administracao.');
      err.status = 403;
      throw err;
    }

    const senhaConfere = await bcrypt.compare(senha, usuario.senha_hash);
    if (!senhaConfere) {
      throw credenciaisInvalidas();
    }

    const token = assinarToken({
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      papel: usuario.papel,
    });

    return res.json({
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        papel: usuario.papel,
        avatarUrl: usuario.avatar_url,
      },
      token,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * US02 - Logout
 * POST /api/auth/logout
 * Como o JWT e stateless, o "logout" e responsabilidade do cliente
 * (descartar o token). Este endpoint existe para uso futuro com blacklist
 * de tokens/refresh tokens, e para padronizar o fluxo no frontend.
 */
async function logout(req, res) {
  return res.status(200).json({ mensagem: 'Sessao encerrada. Descarte o token no cliente.' });
}

/**
 * GET /api/auth/me
 * Retorna os dados do usuario autenticado (a partir do token).
 */
async function me(req, res, next) {
  try {
    const resultado = await pool.query(
      `SELECT id, nome, email, papel, ativo, avatar_url, criado_em FROM usuarios WHERE id = $1`,
      [req.user.id]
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
 * Autoatendimento: o usuario atualiza o proprio nome/e-mail.
 * PUT /api/auth/me
 * (Diferente de PATCH /api/usuarios/:id, que e exclusivo do administrador
 * editando OUTRO usuario — ver userController.atualizarDadosUsuario.)
 */
async function atualizarMinhaConta(req, res, next) {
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

    valores.push(req.user.id);
    const resultado = await pool.query(
      `UPDATE usuarios SET ${campos.join(', ')}, atualizado_em = now() WHERE id = $${valores.length}
       RETURNING id, nome, email, papel, ativo, avatar_url`,
      valores
    );

    return res.json(resultado.rows[0]);
  } catch (err) {
    return next(err);
  }
}

/**
 * Autoatendimento: o usuario troca a propria senha (precisa confirmar a atual).
 * PUT /api/auth/me/senha
 * Body: { senhaAtual, novaSenha }
 */
async function alterarMinhaSenha(req, res, next) {
  try {
    const { senhaAtual, novaSenha } = req.body;

    if (!campoObrigatorio(senhaAtual) || !campoObrigatorio(novaSenha)) {
      throw erroValidacao('Informe a senha atual e a nova senha.');
    }
    if (novaSenha.length < 6) {
      throw erroValidacao('A nova senha deve ter ao menos 6 caracteres.');
    }

    const resultado = await pool.query('SELECT senha_hash FROM usuarios WHERE id = $1', [req.user.id]);
    if (resultado.rowCount === 0) {
      return res.status(404).json({ erro: 'Usuario nao encontrado.' });
    }

    const confere = await bcrypt.compare(senhaAtual, resultado.rows[0].senha_hash);
    if (!confere) {
      const err = new Error('Senha atual incorreta.');
      err.status = 401;
      throw err;
    }

    const novoHash = await bcrypt.hash(novaSenha, SALT_ROUNDS);
    await pool.query('UPDATE usuarios SET senha_hash = $1, atualizado_em = now() WHERE id = $2', [
      novoHash,
      req.user.id,
    ]);

    return res.json({ mensagem: 'Senha atualizada com sucesso.' });
  } catch (err) {
    return next(err);
  }
}

module.exports = { cadastrar, login, logout, me, atualizarMinhaConta, alterarMinhaSenha };
