const pool = require('../config/db');
const { erroValidacao } = require('../utils/validate');

/**
 * Factory de controller CRUD generico para as sub-entidades do perfil do
 * aluno (US03): experiencias, projetos, cursos, certificados, habilidades.
 *
 * Todas essas entidades compartilham o mesmo padrao:
 *  - pertencem a um usuario (usuario_id)
 *  - so podem ser criadas/editadas/excluidas pelo proprio dono do registro
 *  - sao consultadas pelo dono (lista propria) ou de forma agregada por
 *    professores/administradores via US05 (rota de consulta/pesquisa)
 *
 * @param {object} opcoes
 * @param {string} opcoes.tabela - nome da tabela no banco
 * @param {string[]} opcoes.camposObrigatorios - campos exigidos na criacao
 * @param {string[]} opcoes.camposPermitidos - todos os campos editaveis (inclui os obrigatorios)
 */
function criarCrudController({ tabela, camposObrigatorios, camposPermitidos }) {
  function montarSetClause(dados) {
    const campos = Object.keys(dados).filter((campo) => camposPermitidos.includes(campo));
    const setClause = campos.map((campo, i) => `${campo} = $${i + 2}`).join(', ');
    const valores = campos.map((campo) => dados[campo]);
    return { setClause, valores, campos };
  }

  async function listar(req, res, next) {
    try {
      const resultado = await pool.query(
        `SELECT * FROM ${tabela} WHERE usuario_id = $1 ORDER BY criado_em DESC`,
        [req.user.id]
      );
      return res.json(resultado.rows);
    } catch (err) {
      return next(err);
    }
  }

  async function buscarPorId(req, res, next) {
    try {
      const resultado = await pool.query(
        `SELECT * FROM ${tabela} WHERE id = $1 AND usuario_id = $2`,
        [req.params.id, req.user.id]
      );
      if (resultado.rowCount === 0) {
        return res.status(404).json({ erro: 'Registro nao encontrado.' });
      }
      return res.json(resultado.rows[0]);
    } catch (err) {
      return next(err);
    }
  }

  async function criar(req, res, next) {
    try {
      for (const campo of camposObrigatorios) {
        if (req.body[campo] === undefined || req.body[campo] === null || req.body[campo] === '') {
          throw erroValidacao(`O campo "${campo}" e obrigatorio.`);
        }
      }

      const campos = Object.keys(req.body).filter((c) => camposPermitidos.includes(c));
      const colunas = ['usuario_id', ...campos];
      const placeholders = colunas.map((_, i) => `$${i + 1}`);
      const valores = [req.user.id, ...campos.map((c) => req.body[c])];

      const resultado = await pool.query(
        `INSERT INTO ${tabela} (${colunas.join(', ')}) VALUES (${placeholders.join(', ')}) RETURNING *`,
        valores
      );
      return res.status(201).json(resultado.rows[0]);
    } catch (err) {
      return next(err);
    }
  }

  async function atualizar(req, res, next) {
    try {
      const { setClause, valores } = montarSetClause(req.body);
      if (!setClause) {
        throw erroValidacao('Nenhum campo valido enviado para atualizacao.');
      }

      const resultado = await pool.query(
        `UPDATE ${tabela} SET ${setClause}, atualizado_em = now()
         WHERE id = $1 AND usuario_id = $${valores.length + 2}
         RETURNING *`,
        [req.params.id, ...valores, req.user.id]
      );

      if (resultado.rowCount === 0) {
        return res.status(404).json({ erro: 'Registro nao encontrado.' });
      }
      return res.json(resultado.rows[0]);
    } catch (err) {
      return next(err);
    }
  }

  async function excluir(req, res, next) {
    try {
      const resultado = await pool.query(
        `DELETE FROM ${tabela} WHERE id = $1 AND usuario_id = $2 RETURNING id`,
        [req.params.id, req.user.id]
      );
      if (resultado.rowCount === 0) {
        return res.status(404).json({ erro: 'Registro nao encontrado.' });
      }
      return res.status(204).send();
    } catch (err) {
      return next(err);
    }
  }

  return { listar, buscarPorId, criar, atualizar, excluir };
}

module.exports = criarCrudController;
