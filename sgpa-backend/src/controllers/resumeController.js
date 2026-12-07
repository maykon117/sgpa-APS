const { montarPerfilCompleto } = require('./profileController');
const { erroValidacao, emailValido } = require('../utils/validate');

/**
 * Monta o objeto de curriculo estruturado a partir do perfil completo.
 * Extraido em funcao propria para ser reaproveitado tanto pela
 * visualizacao (gerarMeuCurriculo) quanto pelo envio por e-mail.
 */
function montarCurriculo(dados) {
  return {
    dadosPessoais: {
      nome: dados.usuario.nome,
      email: dados.usuario.email,
      curso: dados.perfil?.curso || null,
      instituicao: dados.perfil?.instituicao || null,
      cidade: dados.perfil?.cidade || null,
      biografia: dados.perfil?.biografia || null,
    },
    experiencias: dados.experiencias.map(({ instituicao, cargo, tipo, data_inicio, data_fim, descricao }) => ({
      instituicao, cargo, tipo, data_inicio, data_fim, descricao,
    })),
    projetos: dados.projetos.map(({ nome, descricao, tecnologias, data_inicio, data_fim, link }) => ({
      nome, descricao, tecnologias, data_inicio, data_fim, link,
    })),
    cursos: dados.cursos.map(({ nome, instituicao, carga_horaria, data_inicio, data_fim }) => ({
      nome, instituicao, carga_horaria, data_inicio, data_fim,
    })),
    certificados: dados.certificados.map(({ nome, instituicao, data_emissao, carga_horaria }) => ({
      nome, instituicao, data_emissao, carga_horaria,
    })),
    habilidades: dados.habilidades.map(({ nome, nivel }) => ({ nome, nivel })),
    geradoEm: new Date().toISOString(),
  };
}

/**
 * US05 - Geracao/visualizacao de curriculo
 * GET /api/curriculo/me
 * Monta um curriculo estruturado a partir dos dados ja cadastrados pelo
 * proprio aluno (perfil, experiencias, projetos, cursos, certificados,
 * habilidades). A "geracao" aqui e a montagem do JSON estruturado; a
 * exportacao para PDF/impressao fica a cargo do frontend a partir deste
 * mesmo payload (nenhuma dependencia extra foi adicionada no backend).
 */
async function gerarMeuCurriculo(req, res, next) {
  try {
    const dados = await montarPerfilCompleto(req.user.id);
    if (!dados) {
      return res.status(404).json({ erro: 'Usuario nao encontrado.' });
    }

    return res.json(montarCurriculo(dados));
  } catch (err) {
    return next(err);
  }
}

/**
 * RF18 - Envio do curriculo por e-mail.
 * POST /api/curriculo/enviar-email
 * Body: { para: string }
 *
 * Requer SMTP configurado via variaveis de ambiente (SMTP_HOST, SMTP_PORT,
 * SMTP_USER, SMTP_PASS, SMTP_FROM). Sem essa configuracao, o backend nao
 * inventa um envio: responde 501 explicando o que falta, para nao dar a
 * falsa impressao de que o e-mail foi enviado.
 *
 * Enquanto o SMTP nao estiver configurado, o frontend usa uma alternativa
 * client-side (abre o aplicativo de e-mail do usuario via "mailto:").
 */
async function enviarPorEmail(req, res, next) {
  try {
    const { para } = req.body;
    if (!emailValido(para)) {
      throw erroValidacao('Informe um e-mail de destino valido em "para".');
    }

    const smtpConfigurado =
      process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS;

    if (!smtpConfigurado) {
      return res.status(501).json({
        erro:
          'Envio de e-mail nao configurado neste ambiente. Defina SMTP_HOST, SMTP_PORT, ' +
          'SMTP_USER, SMTP_PASS e SMTP_FROM no .env para habilitar este recurso.',
      });
    }

    let nodemailer;
    try {
      nodemailer = require('nodemailer');
    } catch (e) {
      return res.status(501).json({
        erro: 'Dependencia "nodemailer" nao instalada. Rode "npm install nodemailer" no backend.',
      });
    }

    const dados = await montarPerfilCompleto(req.user.id);
    if (!dados) {
      return res.status(404).json({ erro: 'Usuario nao encontrado.' });
    }
    const curriculo = montarCurriculo(dados);

    const transporte = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });

    const habilidadesTexto = curriculo.habilidades.map((h) => h.nome).join(', ') || 'nao informadas';

    await transporte.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: para,
      subject: `Curriculo - ${curriculo.dadosPessoais.nome}`,
      text:
        `Curriculo de ${curriculo.dadosPessoais.nome}\n` +
        `Curso: ${curriculo.dadosPessoais.curso || 'nao informado'}\n` +
        `Habilidades: ${habilidadesTexto}\n\n` +
        `Este e-mail foi gerado automaticamente pelo SGPA.`,
    });

    return res.json({ mensagem: `Curriculo enviado para ${para}.` });
  } catch (err) {
    return next(err);
  }
}

module.exports = { gerarMeuCurriculo, enviarPorEmail };
