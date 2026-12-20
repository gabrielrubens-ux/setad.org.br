const path = require("path");
const fs = require("fs");

const CONFIG_PATH = path.join(__dirname, "..", "..", "config", "youtube-setad.json");
const CACHE_MS = 15 * 60 * 1000;

let cache = { em: 0, videos: null, canal: null };

function lerConfig() {
  try {
    const raw = fs.readFileSync(CONFIG_PATH, "utf8");
    return JSON.parse(raw);
  } catch (_e) {
    return {
      channelId: "UCylOo_tCj5sdb5hYJb0jrUw",
      canalUrl: "https://www.youtube.com/@SETAD-BELEM",
      maxVideos: 30
    };
  }
}

function decodificarEntidade(texto) {
  return String(texto || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function extrairTag(bloco, tagLocal) {
  const re = new RegExp("<" + tagLocal + "[^>]*>([\\s\\S]*?)</" + tagLocal.split(":").pop() + ">");
  const m = bloco.match(re);
  return m ? decodificarEntidade(m[1].trim()) : "";
}

function parseFeedRss(xml, limite) {
  const videos = [];
  const reEntry = /<entry>([\s\S]*?)<\/entry>/g;
  let match;
  while ((match = reEntry.exec(xml)) !== null && videos.length < limite) {
    const bloco = match[1];
    const videoId =
      extrairTag(bloco, "yt:videoId") ||
      (bloco.match(/<yt:videoId>([^<]+)</) || [])[1];
    if (!videoId) continue;
    const titulo = extrairTag(bloco, "title");
    const publicado = extrairTag(bloco, "published");
    const thumbMatch = bloco.match(/<media:thumbnail[^>]+url="([^"]+)"/);
    const thumb = thumbMatch ? thumbMatch[1] : "https://i.ytimg.com/vi/" + videoId + "/hqdefault.jpg";
    const linkMatch = bloco.match(/<link rel="alternate" href="([^"]+)"/);
    const url = linkMatch
      ? linkMatch[1]
      : "https://www.youtube.com/watch?v=" + encodeURIComponent(videoId);
    videos.push({
      id: videoId,
      titulo: titulo || "Vídeo SETAD",
      publicado: publicado || null,
      thumbnail: thumb,
      url: url,
      embedUrl: "https://www.youtube-nocookie.com/embed/" + videoId + "?playsinline=1&rel=0"
    });
  }
  return videos;
}

async function buscarVideosCanal() {
  const cfg = lerConfig();
  const agora = Date.now();
  if (cache.videos && agora - cache.em < CACHE_MS) {
    return { videos: cache.videos, canal: cache.canal };
  }

  const channelId = cfg.channelId;
  const feedUrl =
    "https://www.youtube.com/feeds/videos.xml?channel_id=" + encodeURIComponent(channelId);
  const res = await fetch(feedUrl, {
    headers: { "User-Agent": "SETAD-App/1.0 (+https://setad.org.br)" }
  });
  if (!res.ok) {
    throw new Error("Feed YouTube indisponível (" + res.status + ")");
  }
  const xml = await res.text();
  const limite = Math.min(Math.max(Number(cfg.maxVideos) || 30, 5), 50);
  const videos = parseFeedRss(xml, limite);
  const canal = {
    channelId: channelId,
    url: cfg.canalUrl || "https://www.youtube.com/channel/" + channelId,
    titulo: "SETAD Belém"
  };
  cache = { em: agora, videos: videos, canal: canal };
  return { videos: videos, canal: canal };
}

function registrarRotasYoutubeSetad(app) {
  app.get("/api/app/youtube-setad", async function (_req, res) {
    try {
      const dados = await buscarVideosCanal();
      res.json({
        ok: true,
        canal: dados.canal,
        videos: dados.videos,
        atualizadoEm: new Date(cache.em).toISOString()
      });
    } catch (err) {
      res.status(502).json({
        ok: false,
        erro: err.message || "Não foi possível carregar os vídeos do YouTube."
      });
    }
  });
}

module.exports = { registrarRotasYoutubeSetad, buscarVideosCanal, parseFeedRss };