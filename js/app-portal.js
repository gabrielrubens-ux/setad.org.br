/**
 * Portal e áreas institucionais com visual do app (Capacitor).
 * Mesmas páginas e API do site — só layout, topo com voltar ao app.
 */
(function () {
  "use strict";

  var PAGINAS_APP_PORTAL = {
    "login-aluno": true,
    "painel-aluno": true,
    "login-professor": true,
    "painel-professor": true,
    "login-direcao": true,
    "painel-diretor": true,
    "painel-contador": true,
    "painel-secretaria": true,
    "painel-coordenacao": true,
    "painel-contador-aluno-pagamentos": true
  };

  var TITULOS = {
    "login-aluno": "Área do Aluno",
    "painel-aluno": "Área do Aluno",
    "login-professor": "Área do Professor",
    "painel-professor": "Área do Professor",
    "login-direcao": "Área institucional",
    "painel-diretor": "Direção",
    "painel-contador": "Contabilidade",
    "painel-secretaria": "Secretaria",
    "painel-coordenacao": "Coordenação",
    "painel-contador-aluno-pagamentos": "Pagamentos"
  };

  function isNative() {
    return !!(window.Capacitor &&
      window.Capacitor.isNativePlatform &&
      window.Capacitor.isNativePlatform());
  }

  function slugPagina() {
    return (location.pathname.split("/").pop() || "").replace(/\.html$/, "");
  }

  function paginaSuportada() {
    return !!PAGINAS_APP_PORTAL[slugPagina()];
  }

  function montarTopo() {
    var body = document.body;
    if (!body || document.getElementById("appPortalTopo")) return;

    body.classList.remove("portal-marca-dagua");

    var pagina = slugPagina();
    var topo = document.createElement("header");
    topo.id = "appPortalTopo";
    topo.className = "app-portal-topo";
    topo.innerHTML =
      '<a class="app-portal-topo__voltar" href="/app.html#portal" aria-label="Voltar ao app">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.4 5.4 14 4l-8 8 8 8 1.4-1.4L8.8 12z"/></svg>' +
      "</a>" +
      '<strong class="app-portal-topo__titulo"></strong>' +
      '<img class="app-portal-topo__logo" src="/assets/images/marca-dagua-setad.png" alt="" width="32" height="32">';
    topo.querySelector(".app-portal-topo__titulo").textContent = TITULOS[pagina] || "Portal SETAD";
    body.insertBefore(topo, body.firstChild);
  }

  function ativar() {
    if (!paginaSuportada()) return;

    var html = document.documentElement;
    if (html.classList.contains("setad-app-portal")) return;
    html.classList.add("setad-app-portal");

    if (!document.querySelector('link[href*="Outfit"]')) {
      var fonte = document.createElement("link");
      fonte.rel = "stylesheet";
      fonte.href =
        "https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap";
      document.head.appendChild(fonte);
    }

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", montarTopo);
    } else {
      montarTopo();
    }
  }

  window.SETADAppPortal = {
    ativar: ativar,
    paginaSuportada: paginaSuportada
  };

  if (isNative()) {
    ativar();
  }
})();