/**
 * Exclusão de conta do portal do aluno (autosserviço — LGPD / lojas de apps).
 */
const bcrypt = require("bcryptjs");
const { db, listJson, upsertJson, deleteJson } = require("../db");
const { EMAIL_REVISAO } = require("../conta-revisao-lojas");
const { EMAIL_COLABORADORES } = require("../conta-teste-colaboradores");

const TABELAS_JSON = {
  matriculas: "matriculas",
  entregas: "entregas",
  pagamentos: "pagamentos",
  notasAcademicas: "notas_academicas"
};

function normalizarEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function gerarId(prefixo) {
  return prefixo + "-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
}

function findUserAluno(email) {
  const user = db
    .prepare("SELECT * FROM users WHERE email = ? COLLATE NOCASE")
    .get(normalizarEmail(email));
  if (!user) return null;
  if (user.perfil !== "aluno") {
    return { bloqueado: true, user: user };
  }
  return { bloqueado: false, user: user };
}

function removerRegistrosJsonPorAluno(tabela, email, campoEmail) {
  const alvo = campoEmail || "alunoEmail";
  const emailNorm = normalizarEmail(email);
  const itens = listJson(tabela);
  let removidos = 0;
  itens.forEach(function (item) {
    const valor = (item[alvo] || item.email || "").toLowerCase();
    if (valor === emailNorm && item.id) {
      deleteJson(tabela, item.id);
      removidos += 1;
    }
  });
  return removidos;
}

function removerMatriculasPorEmail(email) {
  const emailNorm = normalizarEmail(email);
  const matriculas = listJson(TABELAS_JSON.matriculas);
  let removidos = 0;
  matriculas.forEach(function (m) {
    if ((m.email || "").toLowerCase() === emailNorm && m.id) {
      deleteJson(TABELAS_JSON.matriculas, m.id);
      removidos += 1;
    }
  });
  return removidos;
}

function registrarAuditoriaExclusao(entrada) {
  const registro = Object.assign(
    {
      id: gerarId("aud-exc-portal"),
      criadoEm: new Date().toISOString(),
      origem: "autosservico_aluno"
    },
    entrada
  );
  upsertJson("exclusoes_auditoria", registro);
}

/**
 * Remove conta do portal, foto e vínculos acadêmicos identificáveis pelo e-mail.
 * Matrículas e registros financeiros vinculados são removidos do cadastro ativo
 * (a secretaria pode reter cópias de auditoria já existentes conforme política interna).
 */
function excluirContaPortalAluno(email, opcoes) {
  const emailNorm = normalizarEmail(email);
  const opts = opcoes || {};

  if (!emailNorm) {
    return { ok: false, erro: "E-mail inválido." };
  }

  if (
    emailNorm === normalizarEmail(EMAIL_REVISAO) ||
    emailNorm === normalizarEmail(EMAIL_COLABORADORES)
  ) {
    return {
      ok: false,
      erro: "Esta conta é reservada para testes do portal e não pode ser excluída por aqui."
    };
  }

  const verificacao = findUserAluno(emailNorm);
  if (verificacao && verificacao.bloqueado) {
    return {
      ok: false,
      erro:
        "Este e-mail pertence à área institucional ou de professor. Use o canal de contato do SETAD para solicitações sobre outros perfis."
    };
  }

  const user = verificacao ? verificacao.user : null;

  if (!user) {
    return {
      ok: false,
      erro:
        "Não há conta de acesso do portal com este e-mail. Se você só iniciou matrícula e não criou senha, solicite exclusão em recepcao@setad.org.br informando seu e-mail."
    };
  }

  if (!opts.senha) {
    return { ok: false, erro: "Informe a senha para confirmar a exclusão." };
  }

  if (!bcrypt.compareSync(String(opts.senha), user.password_hash)) {
    return { ok: false, erro: "Senha incorreta." };
  }

  const resumo = {
    usuarioRemovido: false,
    matriculasRemovidas: 0,
    entregasRemovidas: 0,
    pagamentosRemovidos: 0,
    notasRemovidas: 0
  };

  if (user) {
    db.prepare("DELETE FROM users WHERE email = ? COLLATE NOCASE AND perfil = 'aluno'").run(
      emailNorm
    );
    resumo.usuarioRemovido = true;
  }

  db.prepare("DELETE FROM verificacoes_pendentes WHERE email = ? COLLATE NOCASE").run(emailNorm);
  db.prepare("DELETE FROM fotos_alunos WHERE email = ? COLLATE NOCASE").run(emailNorm);

  resumo.matriculasRemovidas = removerMatriculasPorEmail(emailNorm);
  resumo.entregasRemovidas = removerRegistrosJsonPorAluno(TABELAS_JSON.entregas, emailNorm);
  resumo.pagamentosRemovidos = removerRegistrosJsonPorAluno(TABELAS_JSON.pagamentos, emailNorm);
  resumo.notasRemovidas = removerRegistrosJsonPorAluno(TABELAS_JSON.notasAcademicas, emailNorm);

  registrarAuditoriaExclusao({
    acao: "exclusao_conta_portal_aluno",
    alunoEmail: emailNorm,
    detalhes: JSON.stringify(resumo),
    ip: opts.ip || null
  });

  return {
    ok: true,
    mensagem:
      "Sua conta do portal e os dados de acesso foram excluídos. Se ainda precisar de atendimento institucional, escreva para recepcao@setad.org.br.",
    resumo: resumo
  };
}

module.exports = {
  excluirContaPortalAluno,
  findUserAluno
};