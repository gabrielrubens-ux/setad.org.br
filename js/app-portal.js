/**
 * Portal com visual de app (login e painéis de aluno/professor).
 * Carregado no <head>: no app Android aplica html.setad-app-portal (estilos em css/app-portal.css)
 * e cria o topo com botão de voltar ao app. No navegador não faz nada.
 */
(function () {
  "use strict";

  var TITULOS = {
    "login-aluno": "Área do Aluno",
    "painel-aluno": "Área do Aluno",
    "login-professor": "Área do Professor",
    "painel-professor": "Área do Professor"
  };

  function montarTopo() {
    var body = document.body;
    if (!body || document.getElementById("appPortalTopo")) return;

    /* Fundo com foto do site e regras de z-index que não se aplicam ao app */
    body.classList.remove("portal-marca-dagua");

    var pagina = (location.pathname.split("/").pop() || "").replace(/\.html$/, "");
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
    var html = document.documentElement;
    if (html.classList.contains("setad-app-portal")) return;
    html.classList.add("setad-app-portal");

    var fonte = document.createElement("link");
    fonte.rel = "stylesheet";
    fonte.href = "https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap";
    document.head.appendChild(fonte);

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", montarTopo);
    } else {
      montarTopo();
    }
  }

  window.SETADAppPortal = { ativar: ativar };

  var cap = window.Capacitor;
  if (cap && cap.isNativePlatform && cap.isNativePlatform()) ativar();
})();
