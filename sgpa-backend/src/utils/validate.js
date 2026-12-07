/**
 * Validacoes simples, sem dependencias externas.
 */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function campoObrigatorio(valor) {
  return valor !== undefined && valor !== null && String(valor).trim() !== '';
}

function emailValido(email) {
  return typeof email === 'string' && EMAIL_REGEX.test(email);
}

function erroValidacao(mensagem) {
  const err = new Error(mensagem);
  err.status = 400;
  return err;
}

module.exports = { campoObrigatorio, emailValido, erroValidacao };
