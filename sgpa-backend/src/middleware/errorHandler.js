/**
 * Middleware central de tratamento de erros.
 * Mantem mensagens de erro do banco/infra fora da resposta ao cliente
 * (boa pratica de seguranca), registrando o detalhe apenas no log do servidor.
 */
function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  console.error(err);

  if (err.code === '23505') {
    // violacao de unicidade no PostgreSQL (ex.: e-mail duplicado)
    return res.status(409).json({ erro: 'Registro duplicado.' });
  }

  if (err.code === '23503') {
    // violacao de chave estrangeira
    return res.status(400).json({ erro: 'Referencia invalida.' });
  }

  const status = err.status || 500;
  const mensagem = status === 500 ? 'Erro interno do servidor.' : err.message;
  return res.status(status).json({ erro: mensagem });
}

function rotaNaoEncontrada(req, res) {
  res.status(404).json({ erro: 'Rota nao encontrada.' });
}

module.exports = { errorHandler, rotaNaoEncontrada };
