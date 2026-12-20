/**
 * Lembretes de mensalidade — dias 4 (véspera) e 5 (vencimento), horário de Brasília.
 * Dia 5 = dia civil do mês (não dia útil).
 */

const { gerarId } = require("../seed");
const { db, listJson, upsertJson, getMeta, setMeta } = require("../db");
const {
  enviarEmail,
  montarMensagemLembreteMensalidade
} = require("./email");

const COL_MATRICULAS = "matriculas";
const COL_PAGAMENTOS = "pagamentos";
const COL_NOTIFICACOES = "notificacoes_aluno";
const DIA_VENCIMENTO = 5;
const HORA_MINIMA_ENVIO = 8;
const INTERVALO_MS = 15 * 60 * 1000;
const TZ = "America/Sao_Paulo";

function partesDataBrasil(data) {
  const ref = data || new Date();
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });
  const mapa = {};
  fmt.formatToParts(ref).forEach(function (p) {
    if (p.type !== "literal") mapa[p.type] = p.value;
  });
  return {
    ano: Number(mapa.year),
    mes: Number(mapa.month),
    dia: Number(mapa.day),
    hora: Number(mapa.hour),
    chaveDia: mapa.year + "-" + mapa.month + "-" + mapa.day
  };
}

function referenciaMensalidade(mes, ano) {
  const mm = String(mes).padStart(2, "0");
  return "Mensalidade " + mm + "/" + ano;
}

function matriculaElegivel(matricula) {
  if (!matricula || !(matricula.email || "").trim()) return false;
  const status = String(matricula.status || "ativo").toLowerCase();
  if (status === "cancelado" || status === "inativo" || status === "excluido") {
    return false;
  }
  return true;
}

function mensalidadeMesJaPaga(email, mes, ano, pagamentos) {
  const alvo = (email || "").toLowerCase();
  const ref = referenciaMensalidade(mes, ano);
  return (pagamentos || []).some(function (p) {
    if (!p || (p.alunoEmail || "").toLowerCase() !== alvo) return false;
    if (p.tipo && p.tipo !== "mensalidade") return false;
    const status = String(p.status || "").toLowerCase();
    if (status !== "pago") return false;
    return (p.referencia || "") === ref;
  });
}

function idEnvioLembrete(email, ano, mes, etapa, canal) {
  return (
    (email || "").toLowerCase() +
    ":" +
    ano +
    "-" +
    String(mes).padStart(2, "0") +
    ":" +
    etapa +
    ":" +
    canal
  );
}

function envioJaRegistrado(id) {
  const row = db.prepare("SELECT id FROM lembretes_mensalidade_enviados WHERE id = ?").get(id);
  return Boolean(row);
}

function registrarEnvio(id) {
  db.prepare(
    "INSERT INTO lembretes_mensalidade_enviados (id, enviado_em) VALUES (?, ?)"
  ).run(id, new Date().toISOString());
}

function criarNotificacaoAluno(email, nome, etapa, mes, ano) {
  const msg = montarMensagemLembreteMensalidade(nome, etapa, mes, ano);
  const item = {
    id: gerarId("notif"),
    alunoEmail: (email || "").toLowerCase(),
    tipo: "mensalidade_lembrete",
    etapa: etapa,
    mesReferencia: mes,
    anoReferencia: ano,
    titulo: msg.tituloApp,
    mensagem: msg.textoApp,
    criadoEm: new Date().toISOString(),
    lida: false
  };
  upsertJson(COL_NOTIFICACOES, item);
  return item;
}

async function processarAluno(matricula, etapa, mes, ano, pagamentos) {
  const email = (matricula.email || "").trim().toLowerCase();
  const nome = matricula.nome || matricula.nomeCompleto || "aluno(a)";

  if (mensalidadeMesJaPaga(email, mes, ano, pagamentos)) {
    return { email: email, ignorado: "ja_pago" };
  }

  const idEmail = idEnvioLembrete(email, ano, mes, etapa, "email");
  const idApp = idEnvioLembrete(email, ano, mes, etapa, "app");

  let emailOk = false;
  if (!envioJaRegistrado(idEmail)) {
    const msg = montarMensagemLembreteMensalidade(nome, etapa, mes, ano);
    const resultado = await enviarEmail(email, msg.assunto, msg.texto, msg.html);
    if (resultado.enviado || resultado.modo === "log") {
      registrarEnvio(idEmail);
      emailOk = true;
    }
  } else {
    emailOk = true;
  }

  if (!envioJaRegistrado(idApp)) {
    criarNotificacaoAluno(email, nome, etapa, mes, ano);
    registrarEnvio(idApp);
  }

  return { email: email, emailOk: emailOk };
}

async function executarLoteDoDia(etapa, partes) {
  const chaveMeta = "lembrete_mensalidade_lote:" + partes.chaveDia + ":" + etapa;
  if (getMeta(chaveMeta) === "concluido") {
    return { etapa: etapa, repetido: true };
  }

  const matriculas = listJson(COL_MATRICULAS).filter(matriculaElegivel);
  const pagamentos = listJson(COL_PAGAMENTOS);
  const resumo = { etapa: etapa, total: 0, enviados: 0, ignoradosPago: 0, erros: 0 };

  for (let i = 0; i < matriculas.length; i++) {
    const m = matriculas[i];
    resumo.total += 1;
    try {
      const r = await processarAluno(m, etapa, partes.mes, partes.ano, pagamentos);
      if (r.ignorado === "ja_pago") {
        resumo.ignoradosPago += 1;
      } else if (r.emailOk) {
        resumo.enviados += 1;
      } else {
        resumo.erros += 1;
      }
    } catch (erro) {
      console.error("[SETAD lembrete mensalidade] Falha para", m.email, erro.message);
      resumo.erros += 1;
    }
  }

  setMeta(chaveMeta, "concluido");
  console.log("[SETAD lembrete mensalidade]", etapa, partes.chaveDia, resumo);
  return resumo;
}

async function executarLembretesMensalidadeSeAplicavel() {
  const partes = partesDataBrasil();
  if (partes.hora < HORA_MINIMA_ENVIO) return null;
  if (partes.dia !== 4 && partes.dia !== DIA_VENCIMENTO) return null;

  const etapa = partes.dia === 4 ? "vespera" : "vencimento";
  return executarLoteDoDia(etapa, partes);
}

function iniciarAgendamentoLembretesMensalidade() {
  if (process.env.SETAD_LEMBRETE_MENSALIDADE === "off") {
    console.log("[SETAD lembrete mensalidade] Agendamento desativado (SETAD_LEMBRETE_MENSALIDADE=off).");
    return;
  }

  function tick() {
    executarLembretesMensalidadeSeAplicavel().catch(function (erro) {
      console.error("[SETAD lembrete mensalidade] Erro no agendamento:", erro.message);
    });
  }

  setTimeout(tick, 5000);
  setInterval(tick, INTERVALO_MS);
  console.log(
    "[SETAD lembrete mensalidade] Agendamento ativo — dias 4 e 5, a partir das " +
      HORA_MINIMA_ENVIO +
      "h (" +
      TZ +
      ")."
  );
}

module.exports = {
  DIA_VENCIMENTO,
  partesDataBrasil,
  referenciaMensalidade,
  executarLembretesMensalidadeSeAplicavel,
  iniciarAgendamentoLembretesMensalidade
};