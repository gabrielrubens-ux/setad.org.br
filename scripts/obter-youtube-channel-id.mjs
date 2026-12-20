const handle = process.argv[2] || "SETAD-BELEM";
const url = "https://www.youtube.com/@" + handle;
const res = await fetch(url, {
  headers: { "User-Agent": "Mozilla/5.0 (compatible; SETAD/1.0)" }
});
const html = await res.text();
const m = html.match(/"channelId":"(UC[\w-]{20,})"/) || html.match(/externalId":"(UC[\w-]{20,})"/);
console.log(m ? m[1] : "nao_encontrado");