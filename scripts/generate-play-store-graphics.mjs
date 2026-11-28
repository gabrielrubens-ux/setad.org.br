/**
 * Gera imagens para a Google Play (feature graphic e ícone 512) — pasta versionada.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const outDir = path.join(root, "docs", "play-console", "graficos");
const iconSource = [
  path.join(root, "resources", "icon.png"),
  path.join(root, "assets", "icons", "icon-512.png"),
  path.join(root, "assets", "images", "favicon-setad-circle.png"),
].find((p) => fs.existsSync(p));

const BRAND = "#23406b";

async function featureGraphic1024x500() {
  const width = 1024;
  const height = 500;
  const logoSize = 280;
  const logo = await sharp(iconSource)
    .resize(logoSize, logoSize, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .png()
    .toBuffer();

  const titleSvg = Buffer.from(`
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:${BRAND};stop-opacity:1" />
          <stop offset="100%" style="stop-color:#1a2f52;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#g)"/>
      <text x="360" y="220" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="52" font-weight="700">SETAD</text>
      <text x="360" y="280" fill="rgba(255,255,255,0.92)" font-family="Segoe UI, Arial, sans-serif" font-size="26">Seminário Teológico · Portal do aluno</text>
      <text x="360" y="330" fill="rgba(255,255,255,0.75)" font-family="Segoe UI, Arial, sans-serif" font-size="20">Formação bíblica e acadêmica em Belém (PA)</text>
    </svg>
  `);

  return sharp(titleSvg)
    .composite([{ input: logo, left: 48, top: Math.round((height - logoSize) / 2) }])
    .png()
    .toBuffer();
}

async function main() {
  if (!iconSource) {
    console.error("Nenhum ícone fonte encontrado. Rode: npm run cap:assets");
    process.exit(1);
  }

  fs.mkdirSync(outDir, { recursive: true });

  const featurePath = path.join(outDir, "feature-graphic-1024x500.png");
  await sharp(await featureGraphic1024x500()).png().toFile(featurePath);

  const icon512 = path.join(outDir, "icone-loja-512.png");
  await sharp(iconSource).resize(512, 512, { fit: "contain", background: BRAND }).png().toFile(icon512);

  const iconPlay = path.join(outDir, "icone-loja-512-sem-fundo.png");
  await sharp(iconSource).resize(512, 512, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toFile(iconPlay);

  console.log("Gráficos Play Store gerados em", outDir);
  console.log("  +", path.basename(featurePath));
  console.log("  +", path.basename(icon512));
  console.log("  +", path.basename(iconPlay));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});