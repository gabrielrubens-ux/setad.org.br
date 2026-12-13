/**
 * Gera vídeo leve de fundo para abertura do app (opcional — CSS cobre se o MP4 faltar).
 * Requer: sharp (npm), ffmpeg no PATH.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { spawnSync } from "child_process";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const logoPath = path.join(root, "assets", "images", "logo-setad-transparent.png");
const outDir = path.join(root, "assets", "videos");
const framesDir = path.join(outDir, "_frames");
const outMp4 = path.join(outDir, "setad-splash-intro.mp4");

const W = 720;
const H = 1280;
const FPS = 30;
const DURATION_SEC = 3;
const FRAME_COUNT = FPS * DURATION_SEC;

function lerp(a, b, t) {
  return a + (b - a) * t;
}

async function renderFrame(index) {
  const t = index / (FRAME_COUNT - 1);
  const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 2);
  const ringR = Math.round(lerp(80, 220, t));
  const ringA = Math.round(lerp(0.35, 0, t) * 255);

  const logoSize = Math.round(lerp(W * 0.28, W * 0.38, Math.min(1, t * 1.4)));
  const logoBuf = await sharp(logoPath)
    .resize(logoSize, logoSize, { fit: "inside" })
    .png()
    .toBuffer();

  const cx = W / 2;
  const cy = H * 0.42;

  const svg = `
    <svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="bg" cx="50%" cy="25%" r="85%">
          <stop offset="0%" stop-color="#2f5285"/>
          <stop offset="45%" stop-color="#23406b"/>
          <stop offset="100%" stop-color="#152a47"/>
        </radialGradient>
        <radialGradient id="glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="rgba(201,162,39,${(0.15 + pulse * 0.12).toFixed(3)})"/>
          <stop offset="100%" stop-color="rgba(201,162,39,0)"/>
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#bg)"/>
      <ellipse cx="${W * 0.25}" cy="${H * 0.3}" rx="${W * 0.45}" ry="${H * 0.25}" fill="rgba(120,170,255,0.08)"/>
      <circle cx="${cx}" cy="${cy}" r="${ringR}" fill="none" stroke="rgba(255,255,255,${(ringA / 255).toFixed(3)})" stroke-width="3"/>
      <circle cx="${cx}" cy="${cy}" r="${Math.round(ringR * 0.72)}" fill="url(#glow)"/>
    </svg>`;

  const base = await sharp(Buffer.from(svg)).png().toBuffer();
  const frame = await sharp(base)
    .composite([
      {
        input: logoBuf,
        left: Math.round(cx - logoSize / 2),
        top: Math.round(cy - logoSize / 2)
      }
    ])
    .jpeg({ quality: 82 })
    .toBuffer();

  const name = `frame_${String(index).padStart(4, "0")}.jpg`;
  await sharp(frame).toFile(path.join(framesDir, name));
}

function runFfmpeg() {
  const pattern = path.join(framesDir, "frame_%04d.jpg");
  const args = [
    "-y",
    "-framerate",
    String(FPS),
    "-i",
    pattern,
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    "-an",
    outMp4
  ];
  const result = spawnSync("ffmpeg", args, { stdio: "inherit" });
  return result.status === 0;
}

async function main() {
  if (!fs.existsSync(logoPath)) {
    console.error("Logo não encontrada:", logoPath);
    process.exit(1);
  }

  const ff = spawnSync("ffmpeg", ["-version"], { encoding: "utf8" });
  if (ff.status !== 0) {
    console.warn("ffmpeg não encontrado — pule o vídeo; a animação CSS no app já funciona.");
    process.exit(0);
  }

  fs.mkdirSync(outDir, { recursive: true });
  fs.rmSync(framesDir, { recursive: true, force: true });
  fs.mkdirSync(framesDir, { recursive: true });

  console.log("Gerando", FRAME_COUNT, "frames…");
  for (let i = 0; i < FRAME_COUNT; i++) {
    await renderFrame(i);
    if (i % 10 === 0) console.log(" ", i + 1, "/", FRAME_COUNT);
  }

  console.log("Montando MP4…");
  if (!runFfmpeg()) {
    process.exit(1);
  }

  fs.rmSync(framesDir, { recursive: true, force: true });
  console.log("Pronto:", outMp4);
}

main().catch(function (err) {
  console.error(err);
  process.exit(1);
});