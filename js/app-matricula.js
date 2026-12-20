/**
 * Matrícula com visual de app — Capacitor (Android/iOS).
 * Prévia no PC/navegador: ?setad_app_matricula=1 (ex.: localhost antes do play:publish).
 */
(function () {
  "use strict";

  var PARAM_PREVIEW = "setad_app_matricula";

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
    return /(?:^|[?&])setad_app_matricula=1(?:&|$)/.test(location.search || "");
  }

  function persistirPreviewSeQuery() {
    if (!queryPreviewAtiva()) return;
    try {
      localStorage.setItem("setad_preview_app_matricula", "1");
    } catch (_e) { /* ignore */ }
  }

  function modoPreviewLocal() {
    if (!hostPermitePreview()) return false;
    try {
      if (queryPreviewAtiva()) return true;
      return localStorage.getItem("setad_preview_app_matricula") === "1";
    } catch (_e) {
      return false;
    }
  }

  function deveUsarVisualApp() {
    return isNative() || modoPreviewLocal();
  }

  function segmentoPagina() {
    var p = (location.pathname || "").replace(/\\/g, "/").toLowerCase();
    if (p.indexOf("/matricula/pagamento") !== -1) return "pagamento";
    if (p.indexOf("/matricula/inscricao") !== -1) return "inscricao";
    if (p.indexOf("/matricula/teologia") !== -1) return "teologia";
    if (p.indexOf("/matricula") !== -1) return "inicio";
    return "";
  }

  function titulo(seg) {
    if (seg === "pagamento") return "Pagamento";
    if (seg === "inscricao") return "Inscrição";
    if (seg === "teologia") return "Bacharelado EAD";
    return "Matrícula";
  }

  function hrefVoltar(seg) {
    if (seg === "inscricao" || seg === "pagamento" || seg === "teologia") {
      return "/matricula/index.html";
    }
    return "/app.html#portal";
  }

  function montarTopo(seg) {
    if (!document.body || document.getElementById("appMatriculaTopo")) return;

    var topo = document.createElement("header");
    topo.id = "appMatriculaTopo";
    topo.className = "app-matricula-topo";
    topo.innerHTML =
      '<a class="app-matricula-topo__voltar" href="' + hrefVoltar(seg) + '" aria-label="Voltar">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.4 5.4 14 4l-8 8 8 8 1.4-1.4L8.8 12z"/></svg>' +
      "</a>" +
      '<strong class="app-matricula-topo__titulo"></strong>' +
      '<img class="app-matricula-topo__logo" src="/assets/images/marca-dagua-setad.png" alt="" width="32" height="32">';
    topo.querySelector(".app-matricula-topo__titulo").textContent = titulo(seg);
    document.body.insertBefore(topo, document.body.firstChild);
  }

  function faixaPreview() {
    if (!modoPreviewLocal() || isNative() || !document.body) return;
    if (document.getElementById("setadAppMatriculaPreview")) return;
    var bar = document.createElement("p");
    bar.id = "setadAppMatriculaPreview";
    bar.className = "setad-app-matricula-preview";
    bar.setAttribute("role", "status");
    bar.textContent =
      "Prévia — visual do app (igual ao APK). Para voltar ao site: remova ?setad_app_matricula=1 ou limpe setad_preview_app_matricula no navegador.";
    document.body.appendChild(bar);
  }

  function ativar() {
    persistirPreviewSeQuery();
    if (!deveUsarVisualApp() || !segmentoPagina()) return;

    document.documentElement.classList.add("setad-app-matricula");

    var fonte = document.querySelector('link[href*="Outfit"]');
    if (!fonte) {
      fonte = document.createElement("link");
      fonte.rel = "stylesheet";
      fonte.href =
        "https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap";
      document.head.appendChild(fonte);
    }

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", function () {
        montarTopo(segmentoPagina());
        faixaPreview();
      });
    } else {
      montarTopo(segmentoPagina());
      faixaPreview();
    }
  }

  window.SETADAppMatricula = {
    ativar: ativar,
    modoPreviewLocal: modoPreviewLocal,
    deveUsarVisualApp: deveUsarVisualApp
  };
  ativar();
})();