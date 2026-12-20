/**
 * Polos no app nativo (Capacitor).
 * Prévia no navegador: ?setad_app_polos=1 (localhost / rede local).
 */
(function () {
  "use strict";

  var PARAM_PREVIEW = "setad_app_polos";

  function isNative() {
    return !!(window.Capacitor &&
      window.Capacitor.isNativePlatform &&
      window.Capacitor.isNativePlatform());
  }

  function hostPermitePreview() {
    var h = (location.hostname || "").toLowerCase();
    if (h === "localhost" || h === "127.0.0.1") return true;
    if (/^192\.168\.\d{1,3}\.\d{1,3}$/.test(h)) return true;
    if (/^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(h)) return true;
    return false;
  }

  function queryPreviewAtiva() {
    return /(?:^|[?&])setad_app_polos=1(?:&|$)/.test(location.search || "");
  }

  function persistirPreviewSeQuery() {
    try {
      if (/setad_app_polos=0/.test(location.search || "")) {
        localStorage.removeItem("setad_preview_app_polos");
        return;
      }
      if (!queryPreviewAtiva()) return;
      localStorage.setItem("setad_preview_app_polos", "1");
    } catch (_e) { /* ignore */ }
  }

  function modoPreviewLocal() {
    if (!hostPermitePreview()) return false;
    try {
      if (queryPreviewAtiva()) return true;
      return localStorage.getItem("setad_preview_app_polos") === "1";
    } catch (_e) {
      return false;
    }
  }

  function deveUsarVisualApp() {
    return isNative() || modoPreviewLocal();
  }

  function ehPaginaPolos() {
    var p = (location.pathname || "").replace(/\\/g, "/").toLowerCase();
    return p.indexOf("/polos") !== -1;
  }

  function ajustarTextosApp() {
    var texto = document.querySelector(".pagina-polos__texto");
    if (texto) {
      texto.textContent =
        "Toque em um polo para destacar no mapa. Os links abrem rotas no Google Maps.";
    }
    var dica = document.querySelector(".polos-split__mapa-dica");
    if (dica) {
      dica.textContent = "Mapa sincronizado com a lista abaixo";
    }
  }

  function montarTopo() {
    if (!document.body || document.getElementById("appPolosTopo")) return;

    var topo = document.createElement("header");
    topo.id = "appPolosTopo";
    topo.className = "app-polos-topo";
    topo.innerHTML =
      '<a class="app-polos-topo__voltar" href="/app.html#inicio" aria-label="Voltar ao app">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.4 5.4 14 4l-8 8 8 8 1.4-1.4L8.8 12z"/></svg>' +
      "</a>" +
      '<strong class="app-polos-topo__titulo">Polos</strong>' +
      '<img class="app-polos-topo__logo" src="/assets/images/marca-dagua-setad.png" alt="" width="32" height="32">';
    document.body.insertBefore(topo, document.body.firstChild);
  }

  function faixaPreview() {
    if (!modoPreviewLocal() || isNative() || !document.body) return;
    if (document.getElementById("setadAppPolosPreview")) return;
    var bar = document.createElement("p");
    bar.id = "setadAppPolosPreview";
    bar.className = "setad-app-polos-preview";
    bar.setAttribute("role", "status");
    bar.textContent =
      "Prévia — visual do app. Para o site completo, abra sem ?setad_app_polos=1.";
    document.body.appendChild(bar);
  }

  function ajustarMapaLeaflet() {
    if (typeof L === "undefined") return;
    [80, 250, 600, 1200].forEach(function (ms) {
      setTimeout(function () {
        if (typeof window.setadPolosMapaInvalidate === "function") {
          window.setadPolosMapaInvalidate();
        }
      }, ms);
    });
  }

  function ativar() {
    persistirPreviewSeQuery();
    if (!deveUsarVisualApp() || !ehPaginaPolos()) return;

    document.documentElement.classList.add("setad-app-polos");

    var fonte = document.querySelector('link[href*="Outfit"]');
    if (!fonte) {
      fonte = document.createElement("link");
      fonte.rel = "stylesheet";
      fonte.href =
        "https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap";
      document.head.appendChild(fonte);
    }

    function iniciarUi() {
      montarTopo();
      ajustarTextosApp();
      faixaPreview();
      ajustarMapaLeaflet();
      document.dispatchEvent(new CustomEvent("setad-polos-ui-pronto"));
    }

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", iniciarUi);
    } else {
      iniciarUi();
    }
    window.addEventListener("load", ajustarMapaLeaflet);
  }

  window.SETADAppPolos = {
    ativar: ativar,
    modoPreviewLocal: modoPreviewLocal
  };
  ativar();
})();