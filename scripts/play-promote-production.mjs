/**
 * Promove um versionCode já enviado à Play para a faixa production.
 * Uso: node scripts/play-promote-production.mjs [versionCode]
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { google } from "googleapis";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const PACKAGE = (process.env.SETAD_PLAY_PACKAGE || "org.setad.seminario").trim();

function lerCredenciais() {
  const arquivo = path.join(ROOT, "secrets", "play-service-account.json");
  if (!fs.existsSync(arquivo)) {
    throw new Error("Credenciais ausentes: secrets/play-service-account.json");
  }
  return JSON.parse(fs.readFileSync(arquivo, "utf8"));
}

function notasVersaoPadrao() {
  if (process.env.SETAD_PLAY_RELEASE_NOTES) {
    return process.env.SETAD_PLAY_RELEASE_NOTES.trim();
  }
  const doc = path.join(ROOT, "docs", "play-console", "NOTAS-VERSAO-CURTA.md");
  if (fs.existsSync(doc)) {
    return fs.readFileSync(doc, "utf8").trim().slice(0, 4000);
  }
  return "Atualização do app SETAD.";
}

function lerVersionCodeArg() {
  const arg = (process.argv[2] || "").trim();
  if (arg) {
    const n = Number(arg);
    if (!n) throw new Error("versionCode inválido: " + arg);
    return n;
  }
  const gradle = fs.readFileSync(
    path.join(ROOT, "android", "app", "build.gradle"),
    "utf8"
  );
  const m = gradle.match(/versionCode\s+(\d+)/);
  if (!m) throw new Error("versionCode não encontrado no build.gradle");
  return Number(m[1]);
}

async function promover(versionCode, notas) {
  const auth = new google.auth.GoogleAuth({
    credentials: lerCredenciais(),
    scopes: ["https://www.googleapis.com/auth/androidpublisher"]
  });
  const androidpublisher = google.androidpublisher({ version: "v3", auth });

  console.log("[SETAD Play] Promovendo versionCode", versionCode, "→ production");

  const edit = await androidpublisher.edits.insert({ packageName: PACKAGE });
  const editId = edit.data.id;
  if (!editId) throw new Error("Falha ao abrir edição na Play.");

  const release = {
    status: "completed",
    versionCodes: [String(versionCode)]
  };
  if (notas) {
    release.releaseNotes = [{ language: "pt-BR", text: notas }];
  }

  await androidpublisher.edits.tracks.update({
    packageName: PACKAGE,
    editId,
    track: "production",
    requestBody: {
      track: "production",
      releases: [release]
    }
  });

  await androidpublisher.edits.commit({ packageName: PACKAGE, editId });

  console.log(
    "[SETAD Play] Produção atualizada. Confira: Play Console → SETAD → Produção."
  );
  console.log(
    "[SETAD Play] Lembrete: rodou release? Se rotacionou keystore ou JSON da conta de serviço, rode .\\scripts\\backup-play-local.ps1 (Drive/pendrive)."
  );
}

const versionCode = lerVersionCodeArg();
const notas = notasVersaoPadrao();

promover(versionCode, notas).catch(function (erro) {
  console.error("[SETAD Play] Falha na promoção:", erro.message || erro);
  process.exit(1);
});