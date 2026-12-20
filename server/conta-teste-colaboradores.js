/**
 * Conta padrão para colaboradores SETAD testarem portal aluno e professor.
 * Sincroniza e-mail, senha e matrícula fictícia a cada subida da API.
 *
 * Sobrescreva com SETAD_CONTA_TESTE_PORTAL_EMAIL e SETAD_CONTA_TESTE_PORTAL_SENHA.
 */
const bcrypt = require("bcryptjs");
const { db, upsertJson } = require("./db");
const { upsertAutorizado } = require("./staff-ativacao");
const { PERFIS_TODAS_AREAS_INSTITUCIONAIS } = require("./staff-bootstrap");

const EMAIL_COLABORADORES = String(
  process.env.SETAD_CONTA_TESTE_PORTAL_EMAIL || "teste.portal@setad.org.br"
)
  .trim()
  .toLowerCase();

const SENHA_COLABORADORES = String(
  process.env.SETAD_CONTA_TESTE_PORTAL_SENHA || "SetadPortal2025"
);

const NOME_COLABORADORES = "Colaborador SETAD (teste portal)";
const USER_ID_COLABORADORES = "user-teste-portal-setad";
const MATRICULA_COLABORADORES_ID = "mat-teste-portal-setad";

function normalizarEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function findUserByEmail(email) {
  return db
    .prepare("SELECT * FROM users WHERE email = ? COLLATE NOCASE")
    .get(normalizarEmail(email));
}

function credenciaisTesteColaboradores(email, senha) {
  if (normalizarEmail(email) !== EMAIL_COLABORADORES) return false;
  const informada = String(senha || "");
  if (!informada) return false;
  if (informada === SENHA_COLABORADORES) return true;
  const user = findUserByEmail(EMAIL_COLABORADORES);
  if (user && user.password_hash && bcrypt.compareSync(informada, user.password_hash)) {
    return true;
  }
  return false;
}

function emailContaTesteReservada(email) {
  return normalizarEmail(email) === EMAIL_COLABORADORES;
}

function garantirMatriculaColaboradores() {
  const agora = new Date().toISOString();
  upsertJson("matriculas", {
    id: MATRICULA_COLABORADORES_ID,
    nomeCompleto: "Colaborador SETAD (demonstração — portal)",
    email: EMAIL_COLABORADORES,
    telefone: "(91) 99100-0001",
    cpf: "529.982.247-25",
    dataNascimento: "1985-06-15",
    cidade: "Belém",
    estado: "PA",
    modulo: "basico",
    igreja: "SETAD — conta de teste para colaboradores",
    dataMatricula: agora,
    status: "ativo",
    origem: "teste-portal-colaboradores",
    observacoes:
      "Matrícula fictícia para testes internos do portal (aluno/professor). Sem dados reais de alunos.",
    cadastradoPor: "sistema@setad.org.br"
  });
}

function garantirContaTesteColaboradores() {
  const perfisJson = JSON.stringify(PERFIS_TODAS_AREAS_INSTITUCIONAIS);
  const agora = new Date().toISOString();
  const passwordHash = bcrypt.hashSync(SENHA_COLABORADORES, 10);

  upsertAutorizado(
    EMAIL_COLABORADORES,
    NOME_COLABORADORES,
    "diretor",
    PERFIS_TODAS_AREAS_INSTITUCIONAIS
  );

  db.prepare(
    "DELETE FROM ativacoes_staff_pendentes WHERE email = ? COLLATE NOCASE"
  ).run(EMAIL_COLABORADORES);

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
    USER_ID_COLABORADORES,
    EMAIL_COLABORADORES,
    passwordHash,
    NOME_COLABORADORES,
    "diretor",
    perfisJson,
    "basico",
    MATRICULA_COLABORADORES_ID,
    agora,
    agora
  );

  garantirMatriculaColaboradores();

  console.log(
    "[SETAD] Conta de teste colaboradores sincronizada:",
    EMAIL_COLABORADORES,
    "(senha padrão definida no servidor)"
  );
}

module.exports = {
  EMAIL_COLABORADORES,
  MATRICULA_COLABORADORES_ID,
  credenciaisTesteColaboradores,
  emailContaTesteReservada,
  garantirContaTesteColaboradores,
  findUserByEmail
};