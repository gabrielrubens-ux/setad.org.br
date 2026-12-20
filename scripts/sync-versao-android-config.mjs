/**
 * Atualiza config/versao-app-android.json e NATIVE_APP_VERSION_CODE a partir do build.gradle.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const GRADLE = path.join(ROOT, "android", "app", "build.gradle");
const CONFIG_JSON = path.join(ROOT, "config", "versao-app-android.json");
const APP_CONFIG = path.join(ROOT, "js", "app-config.js");

export function lerVersaoDoGradle() {
  const texto = fs.readFileSync(GRADLE, "utf8");
  const code = texto.match(/versionCode\s+(\d+)/);
  const name = texto.match(/versionName\s+"([^"]+)"/);
  if (!code) {
    throw new Error("versionCode não encontrado em android/app/build.gradle");
  }
  return {
    versionCode: Number(code[1]),
    versionName: name ? name[1] : String(code[1]),
    packageId: "org.setad.seminario"
  };
}

export function gravarVersaoAndroidPublicada(versao) {
  fs.mkdirSync(path.dirname(CONFIG_JSON), { recursive: true });
  fs.writeFileSync(
    CONFIG_JSON,
    JSON.stringify(
      {
        versionCode: versao.versionCode,
        versionName: versao.versionName,
        packageId: versao.packageId || "org.setad.seminario"
      },
      null,
      2
    ) + "\n",
    "utf8"
  );

  if (fs.existsSync(APP_CONFIG)) {
    let cfg = fs.readFileSync(APP_CONFIG, "utf8");
    cfg = cfg.replace(
      /NATIVE_APP_VERSION:\s*"[^"]*"/,
      'NATIVE_APP_VERSION: "' + versao.versionName + '"'
    );
    cfg = cfg.replace(
      /NATIVE_APP_VERSION_CODE:\s*\d+/,
      "NATIVE_APP_VERSION_CODE: " + versao.versionCode
    );
    fs.writeFileSync(APP_CONFIG, cfg, "utf8");
  }
}

if (process.argv[1] && process.argv[1].includes("sync-versao-android-config")) {
  const v = lerVersaoDoGradle();
  gravarVersaoAndroidPublicada(v);
  console.log(
    "[SETAD] Versão Android sincronizada:",
    v.versionCode,
    v.versionName
  );
}