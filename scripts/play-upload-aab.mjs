/**
 * Envia o AAB para a Play Console via Google Play Developer API.
 * Requer conta de serviço (ver docs/play-console/UPLOAD-AAB-AUTOMATICO.md).
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { google } from "googleapis";
import {
  gravarVersaoAndroidPublicada,
  lerVersaoDoGradle
} from "./sync-versao-android-config.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");

const PACKAGE = (process.env.SETAD_PLAY_PACKAGE || "org.setad.seminario").trim();
const TRACK = (process.env.SETAD_PLAY_TRACK || "internal").trim();
const DEFAULT_AAB = path.join(
  ROOT,
  "android",
  "app",
  "build",
  "outputs",
  "bundle",
  "release",
  "app-release.aab"
);

function usage() {
  console.log(`
Uso: node scripts/play-upload-aab.mjs [caminho-do.aab]

Variáveis:
  SETAD_PLAY_SERVICE_ACCOUNT_FILE  JSON da conta de serviço (padrão: secrets/play-service-account.json)
  SETAD_PLAY_SERVICE_ACCOUNT_JSON  JSON inline (alternativa ao arquivo)
  SETAD_PLAY_PACKAGE               ${PACKAGE}
  SETAD_PLAY_TRACK                 ${TRACK} (internal | alpha | beta | production)
  SETAD_PLAY_RELEASE_NOTES         Texto das notas da versão (pt-BR)
`);
}

function lerCredenciais() {
  const inline = (process.env.SETAD_PLAY_SERVICE_ACCOUNT_JSON || "").trim();
  if (inline) {
    return JSON.parse(inline);
  }
  const arquivo =
    (process.env.SETAD_PLAY_SERVICE_ACCOUNT_FILE || "").trim() ||
    path.join(ROOT, "secrets", "play-service-account.json");
  if (!fs.existsSync(arquivo)) {
    throw new Error(
      "Credenciais da Play não encontradas.\n" +
        "Crie secrets/play-service-account.json (não commite) ou defina SETAD_PLAY_SERVICE_ACCOUNT_FILE.\n" +
        "Guia: docs/play-console/UPLOAD-AAB-AUTOMATICO.md"
    );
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
  return "Atualização do app SETAD (portal do aluno e melhorias institucionais).";
}

async function enviarAab(caminhoAab, notas) {
  if (!fs.existsSync(caminhoAab)) {
    throw new Error("AAB não encontrado: " + caminhoAab + "\nRode antes: npm run play:bundle");
  }

  const auth = new google.auth.GoogleAuth({
    credentials: lerCredenciais(),
    scopes: ["https://www.googleapis.com/auth/androidpublisher"]
  });

  const androidpublisher = google.androidpublisher({ version: "v3", auth });

  console.log("[SETAD Play] Pacote:", PACKAGE);
  console.log("[SETAD Play] Faixa:", TRACK);
  console.log("[SETAD Play] AAB:", caminhoAab);

  const edit = await androidpublisher.edits.insert({ packageName: PACKAGE });
  const editId = edit.data.id;
  if (!editId) {
    throw new Error("Não foi possível abrir edição na Play (edits.insert).");
  }

  const bundle = await androidpublisher.edits.bundles.upload({
    packageName: PACKAGE,
    editId,
    media: {
      mimeType: "application/octet-stream",
      body: fs.createReadStream(caminhoAab)
    }
  });

  const versionCode = Number(bundle.data.versionCode);
  if (!versionCode) {
    throw new Error("Upload do bundle não retornou versionCode.");
  }

  console.log("[SETAD Play] versionCode no AAB:", versionCode);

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
    track: TRACK,
    requestBody: {
      track: TRACK,
      releases: [release]
    }
  });

  await androidpublisher.edits.commit({
    packageName: PACKAGE,
    editId
  });

  try {
    const gradle = lerVersaoDoGradle();
    gradle.versionCode = versionCode;
    gravarVersaoAndroidPublicada(gradle);
    console.log(
      "[SETAD Play] config/versao-app-android.json atualizado (versionCode",
      versionCode + "). Faça deploy do servidor para o aviso no app."
    );
  } catch (syncErro) {
    console.warn("[SETAD Play] Não foi possível sincronizar versao-app-android:", syncErro.message);
  }

  console.log(
    "[SETAD Play] Upload concluído. Confira em Play Console →",
    PACKAGE,
    "→",
    TRACK === "production" ? "Produção" : "Teste (" + TRACK + ")"
  );
  console.log(
    "[SETAD Play] Lembrete: rodou release? Se rotacionou keystore ou JSON da conta de serviço, rode .\\scripts\\backup-play-local.ps1 (Drive/pendrive)."
  );
}

const args = process.argv.slice(2);
if (args.includes("-h") || args.includes("--help")) {
  usage();
  process.exit(0);
}

const aab = path.resolve(args[0] || DEFAULT_AAB);
const notas = notasVersaoPadrao();

enviarAab(aab, notas).catch(function (erro) {
  console.error("[SETAD Play] Falha:", erro.message || erro);
  if (String(erro.message || "").includes("403")) {
    console.error(
      "Dica: na Play Console, vincule a conta de serviço em Configurações → Acesso à API e conceda permissão de lançamento."
    );
  }
  process.exit(1);
});