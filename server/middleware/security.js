const JWT_INSEGURO = [
  "setad-dev-secret-altere-em-producao",
  "altere-esta-chave-em-producao",
  "altere-esta-chave-em-producao"
];

function origensCorsPermitidas() {
  const regras = [
    /^https?:\/\/localhost(:\d+)?$/,
    /^https?:\/\/127\.0\.0\.1(:\d+)?$/,
    /^capacitor:\/\/localhost$/,
    /^https:\/\/localhost$/,
    /^http:\/\/192\.168\.\d{1,3}\.\d{1,3}(:\d+)?$/,
    /^http:\/\/10\.\d{1,3}\.\d{1,3}\.\d{1,3}(:\d+)?$/,
    /^https:\/\/[a-z0-9-]+\.hostingersite\.com$/,
    /^https?:\/\/setad\.org\.br$/,
    /^https?:\/\/www\.setad\.org\.br$/
  ];

  const extra = (process.env.SETAD_CORS_ORIGIN || "")
    .split(",")
    .map(function (item) { return item.trim(); })
    .filter(Boolean);

  extra.forEach(function (pattern) {
    try {
      regras.push(new RegExp(pattern));
    } catch (_error) {
      console.warn("[SETAD] SETAD_CORS_ORIGIN inválido ignorado:", pattern);
    }
  });

  return regras;
}

function corsPermitido(origin) {
  if (!origin) return true;
  return origensCorsPermitidas().some(function (rule) {
    return rule.test(origin);
  });
}

/** Bloqueia caminhos que não devem ser servidos pelo site estático. */
function bloquearCaminhosSensiveis(req, res, next) {
  if (req.method !== "GET" && req.method !== "HEAD") return next();

  var caminho = decodeURIComponent(String(req.path || "")).toLowerCase();
  if (!caminho || caminho.indexOf("..") >= 0) {
    return res.status(404).end();
  }

  var bloqueados =
    /^\/(\.env|\.git|data\/|node_modules\/|android\/|server\/)/.test(caminho) ||
    /\.(env|jks|keystore|pem|key|db|sqlite|sqlite3|log)$/i.test(caminho);

  if (bloqueados) {
    return res.status(404).end();
  }

  next();
}

function headersSeguranca(_req, res, next) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "geolocation=(), microphone=(), camera=()");
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
  res.setHeader("Cross-Origin-Resource-Policy", "same-site");
  if (process.env.NODE_ENV === "production") {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
  next();
}

function validarSegredosProducao() {
  if (process.env.NODE_ENV !== "production") return;

  const secret = (process.env.JWT_SECRET || "").trim();
  if (!secret || JWT_INSEGURO.includes(secret) || secret.length < 32) {
    console.error(
      "[SETAD] JWT_SECRET ausente ou fraco. Defina uma chave aleatória (32+ caracteres) no painel Hostinger."
    );
    process.exit(1);
  }

  const smtpOk = Boolean(
    process.env.SETAD_SMTP_HOST &&
      process.env.SETAD_SMTP_USER &&
      process.env.SETAD_SMTP_PASS
  );
  if (!smtpOk) {
    console.error(
      "[SETAD] SETAD_SMTP_* ausente em produção — códigos de verificação não chegam por e-mail. Veja docs/HOSTINGER-VARIAVEIS-AMBIENTE.md"
    );
  }
}

function criarLimitePorIp(opcoes) {
  const janelaMs = opcoes.janelaMs || 15 * 60 * 1000;
  const maxTentativas = opcoes.maxTentativas || 60;
  const mensagem =
    opcoes.mensagem ||
    "Muitas solicitações deste endereço. Aguarde alguns minutos e tente novamente.";
  const tentativas = new Map();

  return function limitarPorIp(req, res, next) {
    const chave = req.ip || req.socket.remoteAddress || "unknown";
    const agora = Date.now();
    const registro = tentativas.get(chave) || { count: 0, inicio: agora };

    if (agora - registro.inicio > janelaMs) {
      registro.count = 0;
      registro.inicio = agora;
    }

    registro.count += 1;
    tentativas.set(chave, registro);

    if (registro.count > maxTentativas) {
      return res.status(429).json({ ok: false, erro: mensagem });
    }

    next();
  };
}

function criarLimiteLogin() {
  return criarLimitePorIp({
    janelaMs: 15 * 60 * 1000,
    maxTentativas: 20,
    mensagem: "Muitas tentativas de login. Aguarde alguns minutos e tente novamente."
  });
}

const LIMITE_FOTO_DATA_URL_BYTES = 4 * 1024 * 1024;

function validarDataUrlImagem(dataUrl) {
  if (typeof dataUrl !== "string" || !dataUrl.startsWith("data:image/")) {
    return { ok: false, erro: "Envie uma imagem válida (data URL)." };
  }
  if (dataUrl.length > LIMITE_FOTO_DATA_URL_BYTES) {
    return { ok: false, erro: "Imagem muito grande. Use até 4 MB." };
  }
  return { ok: true };
}

/** Login oculto do aluno — só hostname de rede local (não setad.org.br). */
function hostPermiteLoginAlunoRedeLocal(req) {
  const host = (req.headers.host || "").split(":")[0].toLowerCase();
  if (host === "localhost" || host === "127.0.0.1") return true;
  if (/^192\.168\.\d{1,3}\.\d{1,3}$/.test(host)) return true;
  if (/^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(host)) return true;
  if (host.endsWith(".local")) return true;
  if (process.env.NODE_ENV !== "production") return true;
  return false;
}

module.exports = {
  bloquearCaminhosSensiveis,
  corsPermitido,
  headersSeguranca,
  validarSegredosProducao,
  criarLimiteLogin,
  criarLimitePorIp,
  validarDataUrlImagem,
  hostPermiteLoginAlunoRedeLocal
};
