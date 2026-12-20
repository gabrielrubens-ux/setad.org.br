/**
 * Versão do app Android publicada na Play (referência para o aviso de atualização no app).
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const ARQUIVO = path.join(ROOT, "config", "versao-app-android.json");
const PACOTE_PADRAO = "org.setad.seminario";
const URL_PLAY_PADRAO =
  "https://play.google.com/store/apps/details?id=org.setad.seminario";

function lerVersaoAndroidPublicada() {
  try {
    const dados = JSON.parse(fs.readFileSync(ARQUIVO, "utf8"));
    const versionCode = Number(dados.versionCode);
    if (!Number.isFinite(versionCode) || versionCode < 1) {
      throw new Error("versionCode inválido");
    }
    return {
      versionCode,
      versionName: String(dados.versionName || "").trim() || String(versionCode),
      packageId: String(dados.packageId || PACOTE_PADRAO).trim() || PACOTE_PADRAO
    };
  } catch (erro) {
    console.warn("[SETAD] versao-app-android.json ausente ou inválido:", erro.message);
    return null;
  }
}

function urlPlayStore(packageId) {
  return "https://play.google.com/store/apps/details?id=" + encodeURIComponent(packageId || PACOTE_PADRAO);
}

module.exports = {
  lerVersaoAndroidPublicada,
  urlPlayStore,
  URL_PLAY_PADRAO,
  PACOTE_PADRAO
};