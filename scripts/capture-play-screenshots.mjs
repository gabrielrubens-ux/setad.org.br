/**
 * Gera capturas para a Google Play — telefone (9:16) e dobrável/tablet (1:1, 4:3 abertas; 10:16 fechada).
 * Uso: npx playwright install chromium && node scripts/capture-play-screenshots.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";
import { chromium } from "playwright";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const outDir = path.join(root, "docs", "play-console", "graficos", "screenshots");
const outDirTablet7 = path.join(root, "docs", "play-console", "graficos", "tablet 7 polegadas");
const outDirTablet10 = path.join(root, "docs", "play-console", "graficos", "tablet 10 polegadas");
const outDirComputadores = path.join(root, "docs", "play-console", "graficos", "computadores");
const outDirAndroidXr = path.join(root, "docs", "play-console", "graficos", "android xr");
const outDirDobraveis = path.join(root, "docs", "play-console", "graficos", "dispositivos dobraveis");

const BASE = (process.env.SETAD_SCREENSHOT_BASE || "https://setad.org.br").replace(/\/$/, "");
const EMAIL = process.env.SETAD_CONTA_REVISAO_EMAIL || "gabrielrubens0@gmail.com";
const PASS = process.env.SETAD_CONTA_REVISAO_SENHA || "913572";

const PHONE = { width: 1080, height: 1920 };

/** Tablet 7" — retrato 9:16 (1200×1920) e uma paisagem 16:9 na 8ª captura. */
const TABLET_7_PORTRAIT = { width: 1200, height: 1920, label: "9:16" };
const TABLET_7_LANDSCAPE = { width: 1920, height: 1080, label: "16:9" };

/** Tablet 10" — Play: lados entre 1080 e 7680 px. */
const LIMITES_TABLET_10 = { minSide: 1080, maxSide: 7680 };
const TABLET_10_PORTRAIT = { width: 1600, height: 2560, label: "9:16", ...LIMITES_TABLET_10 };
const TABLET_10_LANDSCAPE = { width: 2560, height: 1440, label: "16:9", ...LIMITES_TABLET_10 };

/** Chromebook / computadores — 7× paisagem 16:9 + 1× retrato 9:16. Lados 1080–7680 px. */
const COMPUTADOR_LANDSCAPE = { width: 2560, height: 1440, label: "16:9", ...LIMITES_TABLET_10 };
const COMPUTADOR_PORTRAIT = { width: 1440, height: 2560, label: "9:16", ...LIMITES_TABLET_10 };

/** Android XR — lados 720–7680 px, até 15 MB por imagem. */
const LIMITES_ANDROID_XR = { minSide: 720, maxSide: 7680, maxBytes: 15 * 1024 * 1024 };
const ANDROID_XR_LANDSCAPE = { width: 2560, height: 1440, label: "16:9", ...LIMITES_ANDROID_XR };
const ANDROID_XR_PORTRAIT = { width: 1440, height: 2560, label: "9:16", ...LIMITES_ANDROID_XR };

/** Dispositivos dobráveis — Play: lados 960–3840 px, ≤ 8 MB; 3 obrigatórias + até 8 no total. */
const LIMITES_DOBRAVEIS_PLAY = { minSide: 960, maxSide: 3840, maxBytes: 8 * 1024 * 1024 };

const DISPOSITIVOS_DOBRAVEIS_ROTEIRO = [
  { file: "01-tela-aberta-1x1.png", width: 1920, height: 1920, label: "1:1", path: "/" },
  { file: "02-tela-aberta-4x3.png", width: 2560, height: 1920, label: "4:3", path: "/", scroll: "#sobre" },
  { file: "03-tela-fechada-10x16.png", width: 1200, height: 1920, label: "10:16", path: "/" },
  { file: "04-proporcao-3x4.png", width: 1440, height: 1920, label: "3:4", path: "/login-aluno.html" },
  { file: "05-proporcao-16x10.png", width: 2560, height: 1600, label: "16:10", path: "/matricula/" },
  {
    file: "06-proporcao-16x9.png",
    width: 2560,
    height: 1440,
    label: "16:9",
    path: "/",
    scroll: "#programas, [data-programa-grade], .programa-grade",
  },
  { file: "07-proporcao-9x16.png", width: 1440, height: 2560, label: "9:16", path: "/login-aluno.html" },
  { file: "08-tela-aberta-4x3-matricula.png", width: 2560, height: 1920, label: "4:3", path: "/matricula/" },
];

const HIDE_UI_CSS = `
  .whatsapp-flutuante,
  a[href*="wa.me"],
  [class*="whatsapp"],
  [id*="whatsapp"],
  .pwa-install-prompt,
  .contato-setad,
  .wpp-float { display: none !important; visibility: hidden !important; }
`;

/**
 * Login na API + cookie; devolve o usuário da resposta (perfil conforme areaLogin).
 * Intercepta /auth/me para não sobrescrever a sessão com o perfil “completo” da conta de revisão.
 */
async function autenticarArea(page, context, { email, senha, areaLogin }) {
  const resposta = await context.request.post(`${BASE}/api/auth/login`, {
    data: { email, senha, areaLogin },
  });
  const body = await resposta.json();
  if (!body.ok || !body.user) {
    throw new Error(`Falha ao autenticar (${areaLogin}) em ${BASE}: ${body.erro || resposta.status()}`);
  }
  const sessao = body.user;
  await page.route("**/api/auth/me**", (route) => {
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ ok: true, user: sessao }),
    });
  });
  return body;
}

/** @param {import('playwright').Page} page */
async function prepararPagina(page, viewport = PHONE) {
  await page.setViewportSize({ width: viewport.width, height: viewport.height });
  await page.addInitScript(() => {
    try {
      localStorage.setItem("setad-landing-intro-visto", "1");
    } catch (_) {}
  });
  try {
    await page.addStyleTag({ content: HIDE_UI_CSS });
  } catch (_) {
    /* página ainda carregando */
  }
}

function proporcaoValida(largura, altura, alvoLargura, alvoAltura, tolerancia = 0.02) {
  const r = largura / altura;
  const alvo = alvoLargura / alvoAltura;
  return Math.abs(r - alvo) < tolerancia;
}

/**
 * @param {import('playwright').Page} page
 * @param {{ width: number, height: number, label?: string }} formato
 */
async function capturar(page, nomeArquivo, formato = PHONE, diretorio = outDir) {
  fs.mkdirSync(diretorio, { recursive: true });
  const dest = path.join(diretorio, nomeArquivo);
  await page.screenshot({ path: dest, type: "png", fullPage: false });
  const meta = await sharp(dest).metadata();
  const bytes = fs.statSync(dest).size;

  const okPhone =
    proporcaoValida(meta.width, meta.height, 9, 16) ||
    proporcaoValida(meta.width, meta.height, 16, 9);
  const okFormato =
    formato.width &&
    formato.height &&
    proporcaoValida(meta.width, meta.height, formato.width, formato.height);

  if (!okPhone && !okFormato) {
    throw new Error(
      `Proporção inválida em ${nomeArquivo}: ${meta.width}×${meta.height} (esperado ${formato.label || "9:16 ou 16:9"})`
    );
  }
  const minSide = formato.minSide ?? 320;
  const maxSide = formato.maxSide ?? 3840;
  if (
    meta.width < minSide ||
    meta.height < minSide ||
    meta.width > maxSide ||
    meta.height > maxSide
  ) {
    throw new Error(
      `Tamanho fora dos limites em ${nomeArquivo}: ${meta.width}×${meta.height} (esperado ${minSide}–${maxSide} px por lado)`
    );
  }

  const maxBytes = formato.maxBytes ?? 8 * 1024 * 1024;
  if (bytes > maxBytes) {
    const jpeg = dest.replace(/\.png$/i, ".jpg");
    let quality = 88;
    await sharp(dest).jpeg({ quality, mozjpeg: true }).toFile(jpeg);
    while (quality > 50 && fs.statSync(jpeg).size > maxBytes) {
      quality -= 8;
      await sharp(dest).jpeg({ quality, mozjpeg: true }).toFile(jpeg);
    }
    fs.unlinkSync(dest);
    const jmeta = await sharp(jpeg).metadata();
    const jbytes = fs.statSync(jpeg).size;
    if (jbytes > maxBytes) {
      throw new Error(`Arquivo ainda acima do limite em ${nomeArquivo}: ${(jbytes / 1024 / 1024).toFixed(2)} MB`);
    }
    console.log(
      `  ${path.basename(jpeg)} — ${jmeta.width}×${jmeta.height} — ${formato.label || "9:16"} — ${(jbytes / 1024 / 1024).toFixed(2)} MB`
    );
    return;
  }
  console.log(
    `  ${nomeArquivo} — ${meta.width}×${meta.height} — ${formato.label || "9:16"} — ${(bytes / 1024 / 1024).toFixed(2)} MB`
  );
}

/**
 * Cenas principais da loja (até 8 PNG), em retrato; opcional 8ª em paisagem 16:9.
 * @param {import('playwright').Page} page
 * @param {{ width: number, height: number, label?: string }} viewport
 * @param {{ landscape?: object, portrait?: object }} [extra] — 8ª captura em outra proporção
 */
async function capturarCenasPrincipais(page, context, viewport, diretorio, extra = {}) {
  await prepararPagina(page, viewport);

  await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded", timeout: 90_000 });
  await page.waitForTimeout(1200);
  await capturar(page, "01-inicio.png", viewport, diretorio);

  const sobre = page.locator("#sobre");
  if (await sobre.count()) {
    await sobre.scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    await capturar(page, "02-sobre.png", viewport, diretorio);
  }

  await page.goto(`${BASE}/login-aluno.html`, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await prepararPagina(page, viewport);
  await capturar(page, "03-login-aluno.png", viewport, diretorio);

  await autenticarArea(page, context, { email: EMAIL, senha: PASS, areaLogin: "aluno" });
  await page.goto(`${BASE}/painel-aluno.html`, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await page.waitForFunction(() => window.SETAD && window.SETAD.ready, { timeout: 30_000 });
  await page.waitForFunction(
    () =>
      window.SETAD.session &&
      window.SETAD.session.perfil === "aluno" &&
      document.querySelector("#usuarioNome")?.textContent?.includes("Gabriel"),
    { timeout: 45_000 }
  );
  await page.waitForSelector(".painel .painel__nav", { timeout: 30_000 });
  await page.waitForTimeout(1500);
  await prepararPagina(page, viewport);
  await capturar(page, "04-painel-aluno.png", viewport, diretorio);
  await page.unroute("**/api/auth/me**");

  await page.goto(`${BASE}/matricula/`, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await prepararPagina(page, viewport);
  await page.waitForTimeout(1000);
  await capturar(page, "05-matricula.png", viewport, diretorio);

  await page.goto(`${BASE}/login-direcao.html`, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await prepararPagina(page, viewport);
  await capturar(page, "06-acesso-institucional.png", viewport, diretorio);

  const programas = page.locator("#programas, [data-programa-grade], .programa-grade");
  await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await prepararPagina(page, viewport);
  const sec = programas.first();
  if (await sec.count()) {
    await sec.scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    await capturar(page, "07-programas.png", viewport, diretorio);
  }

  if (extra.landscape) {
    await prepararPagina(page, extra.landscape);
    await page.goto(`${BASE}/matricula/`, { waitUntil: "domcontentloaded", timeout: 60_000 });
    await prepararPagina(page, extra.landscape);
    await page.waitForTimeout(1000);
    await capturar(page, "08-matricula-paisagem.png", extra.landscape, diretorio);
  }
  if (extra.portrait) {
    await prepararPagina(page, extra.portrait);
    await page.goto(`${BASE}/login-aluno.html`, { waitUntil: "domcontentloaded", timeout: 60_000 });
    await prepararPagina(page, extra.portrait);
    await page.waitForTimeout(800);
    await capturar(page, "08-login-retrato.png", extra.portrait, diretorio);
  }
}

/** @param {import('playwright').Page} page */
async function capturarTelefone(page, context) {
  await capturarCenasPrincipais(page, context, PHONE, outDir);
}

/** @param {import('playwright').Page} page */
async function capturarTablet7(page, context) {
  await capturarCenasPrincipais(page, context, TABLET_7_PORTRAIT, outDirTablet7, {
    landscape: TABLET_7_LANDSCAPE,
  });
}

/** @param {import('playwright').Page} page */
async function capturarTablet10(page, context) {
  await capturarCenasPrincipais(page, context, TABLET_10_PORTRAIT, outDirTablet10, {
    landscape: TABLET_10_LANDSCAPE,
  });
}

/** @param {import('playwright').Page} page */
async function capturarComputadores(page, context) {
  await capturarCenasPrincipais(page, context, COMPUTADOR_LANDSCAPE, outDirComputadores, {
    portrait: COMPUTADOR_PORTRAIT,
  });
}

/** @param {import('playwright').Page} page */
async function capturarAndroidXr(page, context) {
  await capturarCenasPrincipais(page, context, ANDROID_XR_LANDSCAPE, outDirAndroidXr, {
    portrait: ANDROID_XR_PORTRAIT,
  });
}

/**
 * Dispositivos dobráveis — 1:1 e 4:3 abertas, 10:16 fechada + proporções adicionais da Play.
 * @param {import('playwright').Page} page
 */
async function capturarDispositivosDobraveis(page) {
  for (const item of DISPOSITIVOS_DOBRAVEIS_ROTEIRO) {
    const formato = {
      width: item.width,
      height: item.height,
      label: item.label,
      ...LIMITES_DOBRAVEIS_PLAY,
    };
    await prepararPagina(page, formato);
    await page.goto(`${BASE}${item.path}`, { waitUntil: "domcontentloaded", timeout: 90_000 });
    await prepararPagina(page, formato);
    if (item.scroll) {
      const alvo = page.locator(item.scroll).first();
      if (await alvo.count()) {
        await alvo.scrollIntoViewIfNeeded();
        await page.waitForTimeout(600);
      } else {
        await page.waitForTimeout(1000);
      }
    } else {
      await page.waitForTimeout(1000);
    }
    await capturar(page, item.file, formato, outDirDobraveis);
  }
}

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  fs.mkdirSync(outDirTablet7, { recursive: true });
  fs.mkdirSync(outDirTablet10, { recursive: true });
  fs.mkdirSync(outDirComputadores, { recursive: true });
  fs.mkdirSync(outDirAndroidXr, { recursive: true });
  fs.mkdirSync(outDirDobraveis, { recursive: true });

  const argOnly = process.argv.find((a) => a.startsWith("--only="));
  const only = (
    argOnly ? argOnly.split("=")[1] : process.env.SETAD_SCREENSHOT_ONLY || ""
  )
    .trim()
    .toLowerCase();

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: PHONE.width, height: PHONE.height },
    deviceScaleFactor: 1,
    locale: "pt-BR",
    userAgent:
      "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36 SETAD-Play-Screenshots",
  });
  const page = await context.newPage();

  console.log("Base:", BASE);

  if (!only || only === "phone" || only === "telefone") {
    console.log("Saída telefone:", outDir);
    console.log("Telefone (9:16):");
    await capturarTelefone(page, context);
  }
  if (!only || only === "tablet7") {
    console.log("Saída tablet 7\":", outDirTablet7);
    console.log("Tablet 7\" (9:16 + 1×16:9):");
    await capturarTablet7(page, context);
  }
  if (!only || only === "tablet10") {
    console.log("Saída tablet 10\":", outDirTablet10);
    console.log("Tablet 10\" (9:16 + 1×16:9, lados 1080–7680 px):");
    await capturarTablet10(page, context);
  }
  if (!only || only === "computadores" || only === "chromebook") {
    console.log("Saída computadores:", outDirComputadores);
    console.log("Computadores (7×16:9 + 1×9:16, lados 1080–7680 px):");
    await capturarComputadores(page, context);
  }
  if (!only || only === "androidxr" || only === "android-xr" || only === "xr") {
    console.log("Saída Android XR:", outDirAndroidXr);
    console.log("Android XR (7×16:9 + 1×9:16, lados 720–7680 px, ≤15 MB):");
    await capturarAndroidXr(page, context);
  }
  if (!only || only === "dobravel" || only === "fold" || only === "dispositivos-dobraveis") {
    console.log("Saída dispositivos dobráveis:", outDirDobraveis);
    console.log("Dobrável (3–8 capturas, lados 960–3840 px):");
    await capturarDispositivosDobraveis(page);
  }

  await browser.close();
  console.log("Concluído.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});