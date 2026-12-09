/**
 * Gera WebP e comprime JPG/PNG dos fundos da seção Parceiros (landing).
 * Uso: npm run imagens:parceiros
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");

const PASTAS = [
  path.join(root, "assets", "images", "parceiros", "boas-novas-bg"),
  path.join(root, "assets", "images", "parceiros", "pecc-bg"),
  path.join(root, "assets", "images", "parceiros", "fbnovas-bg"),
];

const LARGURA_MAX = 1600;
const QUALIDADE_JPEG = 82;
const QUALIDADE_WEBP = 80;

const EXT_IMG = /\.(jpe?g|png)$/i;

function listarImagens(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((nome) => EXT_IMG.test(nome))
    .map((nome) => path.join(dir, nome));
}

function formatarKb(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

async function otimizarArquivo(arquivo) {
  const antes = fs.statSync(arquivo).size;
  const ext = path.extname(arquivo).toLowerCase();
  const webpPath = arquivo.replace(/\.(jpe?g|png)$/i, ".webp");
  const tmpPath = `${arquivo}.setad-opt-tmp`;

  let pipeline = sharp(arquivo).rotate();
  const meta = await pipeline.metadata();
  if (meta.width && meta.width > LARGURA_MAX) {
    pipeline = pipeline.resize({ width: LARGURA_MAX, withoutEnlargement: true });
  }

  if (ext === ".png") {
    await pipeline
      .png({ compressionLevel: 9, palette: meta.hasAlpha ? false : true })
      .toFile(tmpPath);
  } else {
    await pipeline.jpeg({ quality: QUALIDADE_JPEG, mozjpeg: true }).toFile(tmpPath);
  }

  fs.renameSync(tmpPath, arquivo);

  let webpPipe = sharp(arquivo).rotate();
  const meta2 = await webpPipe.metadata();
  if (meta2.width && meta2.width > LARGURA_MAX) {
    webpPipe = webpPipe.resize({ width: LARGURA_MAX, withoutEnlargement: true });
  }
  await webpPipe.webp({ quality: QUALIDADE_WEBP }).toFile(webpPath);

  const depois = fs.statSync(arquivo).size;
  const webpKb = fs.statSync(webpPath).size;

  return {
    arquivo: path.relative(root, arquivo),
    webp: path.relative(root, webpPath),
    antes,
    depois,
    webpBytes: webpKb,
  };
}

async function main() {
  const arquivos = PASTAS.flatMap(listarImagens);
  if (!arquivos.length) {
    console.log("Nenhuma imagem encontrada nas pastas de parceiros.");
    return;
  }

  console.log(`Otimizando ${arquivos.length} imagens (max ${LARGURA_MAX}px de largura)…\n`);

  let totalAntes = 0;
  let totalDepois = 0;
  let totalWebp = 0;

  for (const arquivo of arquivos) {
    try {
      const r = await otimizarArquivo(arquivo);
      totalAntes += r.antes;
      totalDepois += r.depois;
      totalWebp += r.webpBytes;
      console.log(
        `${r.arquivo}: ${formatarKb(r.antes)} → ${formatarKb(r.depois)} | WebP ${formatarKb(r.webpBytes)}`
      );
    } catch (erro) {
      console.error(`Falha em ${arquivo}:`, erro.message);
    }
  }

  console.log(
    `\nTotais originais: ${formatarKb(totalAntes)} → ${formatarKb(totalDepois)} (JPG/PNG no repo)`
  );
  console.log(`WebP gerados: ${formatarKb(totalWebp)} (servidos pelo navegador quando suportado)`);
}

main().catch((erro) => {
  console.error(erro);
  process.exit(1);
});