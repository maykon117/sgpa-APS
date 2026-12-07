const { verificarToken } = require('../utils/jwt');

/**
 * US02 - Login do Usuario (Autenticacao)
 * Middleware que exige um usuario autenticado via Bearer token (JWT).
 * Popula req.user = { id, papel, email, nome }.
 */
function autenticar(req, res, next) {
  const header = req.headers.authorization || '';
  const [tipo, token] = header.split(' ');

  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ erro: 'Token de autenticacao ausente ou invalido.' });
  }

  try {
    const payload = verificarToken(token);
    req.user = payload; // { id, papel, email, nome }
    return next();
  } catch (err) {
    return res.status(401).json({ erro: 'Token invalido ou expirado.' });
  }
}

/**
 * Middleware de autorizacao por papel (RBAC simples).
 * Uso: autorizar('administrador'), autorizar('professor', 'administrador')
 */
function autorizar(...papeisPermitidos) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ erro: 'Usuario nao autenticado.' });
    }
    if (!papeisPermitidos.includes(req.user.papel)) {
      return res.status(403).json({ erro: 'Voce nao tem permissao para acessar este recurso.' });
    }
    return next();
  };
}

module.exports = { autenticar, autorizar };
