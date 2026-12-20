/**
 * Copia Leaflet de node_modules para assets/vendor/leaflet (site e Capacitor).
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = path.join(root, "node_modules", "leaflet", "dist");
const dest = path.join(root, "assets", "vendor", "leaflet");

if (!fs.existsSync(src)) {
  console.error("Leaflet não instalado. Rode: npm install");
  process.exit(1);
}

function copyDir(origem, alvo) {
  fs.mkdirSync(alvo, { recursive: true });
  fs.readdirSync(origem, { withFileTypes: true }).forEach(function (entry) {
    const de = path.join(origem, entry.name);
    const para = path.join(alvo, entry.name);
    if (entry.isDirectory()) {
      copyDir(de, para);
    } else {
      fs.copyFileSync(de, para);
    }
  });
}

copyDir(src, dest);
console.log("Leaflet sincronizado em assets/vendor/leaflet");