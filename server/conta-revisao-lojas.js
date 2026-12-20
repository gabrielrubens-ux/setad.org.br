/**
 * Conta padrão para revisores (Google Play / App Store) e testes institucionais.
 * Sincroniza e-mail, senha e matrícula a cada subida do servidor.
 *
 * Sobrescreva com SETAD_CONTA_REVISAO_EMAIL e SETAD_CONTA_REVISAO_SENHA no ambiente.
 */
const bcrypt = require("bcryptjs");
const { db, upsertJson } = require("./db");
const { upsertAutorizado } = require("./staff-ativacao");
const { PERFIS_TODAS_AREAS_INSTITUCIONAIS } = require("./staff-bootstrap");

const EMAIL_REVISAO = String(
  process.env.SETAD_CONTA_REVISAO_EMAIL || "gabrielrubens0@gmail.com"
)
  .trim()
  .toLowerCase();

const SENHA_REVISAO = String(process.env.SETAD_CONTA_REVISAO_SENHA || "913572");

const NOME_REVISAO = "Gabriel Rubens (revisão lojas)";
const USER_ID_REVISAO = "user-revisao-lojas-gabriel";
const MATRICULA_REVISAO_ID = "mat-revisao-lojas-gabriel";

function normalizarEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function findUserByEmail(email) {
  return db
    .prepare("SELECT * FROM users WHERE email = ? COLLATE NOCASE")
    .get(normalizarEmail(email));
}

function credenciaisRevisaoLojas(email, senha) {
  if (normalizarEmail(email) !== EMAIL_REVISAO) return false;
  const informada = String(senha || "");
  if (!informada) return false;
  if (informada === SENHA_REVISAO) return true;
  const user = findUserByEmail(EMAIL_REVISAO);
  if (user && user.password_hash && bcrypt.compareSync(informada, user.password_hash)) {
    return true;
  }
  return false;
}

/**
 * Ajusta o perfil da sessão conforme a tela de login (aluno, professor ou institucional).
 */
function usuarioParaAreaLogin(usuario, areaLogin) {
  if (!usuario) return null;
  const area = String(areaLogin || "").trim().toLowerCase();
  const base = Object.assign({}, usuario);

  if (area === "aluno") {
    base.perfil = "aluno";
    base.modulo = base.modulo || "basico";
    if (!base.matricula_id) {
      base.matricula_id = MATRICULA_REVISAO_ID;
    }
    base.perfis_institucionais_json = null;
    return base;
  }

  if (area === "professor") {
    base.perfil = "professor";
    base.perfis_institucionais_json = null;
    return base;
  }

  if (area === "autorizado") {
    base.perfil = "autorizado";
    base.perfis_institucionais_json = null;
    return base;
  }

  return base;
}

function garantirMatriculaRevisao() {
  const agora = new Date().toISOString();
  upsertJson("matriculas", {
    id: MATRICULA_REVISAO_ID,
    nomeCompleto: "Gabriel Rubens (demonstração — revisão lojas)",
    email: EMAIL_REVISAO,
    telefone: "(91) 99100-0000",
    cpf: "390.533.447-05",
    dataNascimento: "1990-01-01",
    cidade: "Belém",
    estado: "PA",
    modulo: "basico",
    igreja: "SETAD — conta de teste para revisão de lojas",
    dataMatricula: agora,
    status: "ativo",
    origem: "revisao-play",
    observacoes:
      "Matrícula fictícia para revisores Google Play / App Store. Sem dados de alunos reais.",
    cadastradoPor: "sistema@setad.org.br"
  });
}

function garantirContaRevisaoLojas() {
  const perfisJson = JSON.stringify(PERFIS_TODAS_AREAS_INSTITUCIONAIS);
  const agora = new Date().toISOString();
  const passwordHash = bcrypt.hashSync(SENHA_REVISAO, 10);

  upsertAutorizado(EMAIL_REVISAO, NOME_REVISAO, "diretor", PERFIS_TODAS_AREAS_INSTITUCIONAIS);

  db.prepare(
    "DELETE FROM ativacoes_staff_pendentes WHERE email = ? COLLATE NOCASE"
  ).run(EMAIL_REVISAO);

  db.prepare(`
    INSERT INTO users (
      id, email, password_hash, nome, perfil, perfis_institucionais_json,
      modulo, matricula_id, verificado, created_at, verified_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
    ON CONFLICT(email) DO UPDATE SET
      password_hash = excluded.password_hash,
      nome = excluded.nome,
      perfil = excluded.perfil,
      perfis_institucionais_json = excluded.perfis_institucionais_json,
      modulo = excluded.modulo,
      matricula_id = excluded.matricula_id,
      verificado = 1,
      verified_at = excluded.verified_at
  `).run(
    USER_ID_REVISAO,
    EMAIL_REVISAO,
    passwordHash,
    NOME_REVISAO,
    "diretor",
    perfisJson,
    "basico",
    MATRICULA_REVISAO_ID,
    agora,
    agora
  );

  garantirMatriculaRevisao();

  console.log(
    "[SETAD] Conta de revisão lojas sincronizada:",
    EMAIL_REVISAO,
    "(senha padrão definida no servidor)"
  );
}

module.exports = {
  EMAIL_REVISAO,
  MATRICULA_REVISAO_ID,
  credenciaisRevisaoLojas,
  usuarioParaAreaLogin,
  garantirContaRevisaoLojas,
  findUserByEmail
};