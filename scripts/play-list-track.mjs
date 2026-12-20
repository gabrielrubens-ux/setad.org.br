/**
 * Lista releases na faixa configurada (padrão: internal) via API.
 * Uso: node scripts/play-list-track.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { google } from "googleapis";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const PACKAGE = (process.env.SETAD_PLAY_PACKAGE || "org.setad.seminario").trim();
const TRACK = (process.env.SETAD_PLAY_TRACK || "internal").trim();

function lerCredenciais() {
  const arquivo = path.join(ROOT, "secrets", "play-service-account.json");
  if (!fs.existsSync(arquivo)) throw new Error("Sem secrets/play-service-account.json");
  return JSON.parse(fs.readFileSync(arquivo, "utf8"));
}

const auth = new google.auth.GoogleAuth({
  credentials: lerCredenciais(),
  scopes: ["https://www.googleapis.com/auth/androidpublisher"]
});
const androidpublisher = google.androidpublisher({ version: "v3", auth });

const edit = await androidpublisher.edits.insert({ packageName: PACKAGE });
const editId = edit.data.id;
const track = await androidpublisher.edits.tracks.get({
  packageName: PACKAGE,
  editId,
  track: TRACK
});
console.log(JSON.stringify({ package: PACKAGE, track: TRACK, releases: track.data.releases }, null, 2));
await androidpublisher.edits.delete({ packageName: PACKAGE, editId }).catch(() => {});