/**
 * Aviso de atualização na Google Play — compara versão instalada com a publicada no servidor.
 * Executa na abertura do app e ao voltar do segundo plano (app nativo Capacitor).
 */
(function () {
  "use strict";

  var CHAVE_IGNORAR = "setad_aviso_atualizacao_ignorado_code";
  var PLAY_PADRAO =
    "https://play.google.com/store/apps/details?id=org.setad.seminario";
  var verificando = false;
  var modalAberto = false;

  function isNative() {
    return !!(window.SETADNative && SETADNative.isNative && SETADNative.isNative());
  }

  function injetarEstilos() {
    if (document.getElementById("setad-app-atualizacao-css")) return;
    var link = document.createElement("link");
    link.id = "setad-app-atualizacao-css";
    link.rel = "stylesheet";
    link.href = "/css/app-atualizacao-loja.css";
    document.head.appendChild(link);
  }

  function apiBase() {
    if (window.SETADNative && typeof SETADNative.getApiBase === "function") {
      var base = SETADNative.getApiBase();
      if (base) return String(base).replace(/\/$/, "");
    }
    return "/api";
  }

  function urlApi(caminho) {
    var base = apiBase();
    if (base.indexOf("http") === 0) return base + caminho;
    return base + caminho;
  }

  function codigoIgnorado() {
    try {
      return parseInt(localStorage.getItem(CHAVE_IGNORAR), 10) || 0;
    } catch (_e) {
      return 0;
    }
  }

  function marcarIgnorado(versionCode) {
    try {
      localStorage.setItem(CHAVE_IGNORAR, String(versionCode));
    } catch (_e) {}
  }

  function versaoInstaladaFallback() {
    var cfg = window.SETAD_CONFIG || {};
    var code = parseInt(cfg.NATIVE_APP_VERSION_CODE, 10);
    return {
      versionCode: Number.isFinite(code) ? code : 0,
      versionName: cfg.NATIVE_APP_VERSION || ""
    };
  }

  function obterVersaoInstalada() {
    var App =
      window.Capacitor &&
      window.Capacitor.Plugins &&
      window.Capacitor.Plugins.App;
    if (!App || !App.getInfo) {
      return Promise.resolve(versaoInstaladaFallback());
    }
    return App.getInfo()
      .then(function (info) {
        var build = parseInt(info && info.build, 10);
        return {
          versionCode: Number.isFinite(build) ? build : versaoInstaladaFallback().versionCode,
          versionName: (info && info.version) || versaoInstaladaFallback().versionName
        };
      })
      .catch(function () {
        return versaoInstaladaFallback();
      });
  }

  function abrirPlayStore(url) {
    var destino = url || PLAY_PADRAO;
    var App =
      window.Capacitor &&
      window.Capacitor.Plugins &&
      window.Capacitor.Plugins.App;
    if (App && App.openUrl) {
      App.openUrl({ url: destino }).catch(function () {
        window.location.href = destino;
      });
      return;
    }
    window.open(destino, "_blank", "noopener,noreferrer");
  }

  function fecharModal(overlay) {
    if (overlay && overlay.parentNode) {
      overlay.parentNode.removeChild(overlay);
    }
    modalAberto = false;
    document.documentElement.classList.remove("setad-app-update-aberto");
  }

  function mostrarModal(remota) {
    if (modalAberto) return;
    modalAberto = true;
    injetarEstilos();
    document.documentElement.classList.add("setad-app-update-aberto");

    var overlay = document.createElement("div");
    overlay.className = "setad-app-update";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-labelledby", "setadAppUpdateTitulo");

    var nome = remota.versionName ? " (versão " + remota.versionName + ")" : "";
    overlay.innerHTML =
      '<div class="setad-app-update__card">' +
      '<h2 class="setad-app-update__titulo" id="setadAppUpdateTitulo">Nova atualização disponível</h2>' +
      "<p class=\"setad-app-update__texto\">Há uma versão mais recente do app SETAD na Google Play" +
      nome +
      ". Atualize para receber melhorias e correções.</p>" +
      '<div class="setad-app-update__acoes">' +
      '<button type="button" class="setad-app-update__btn setad-app-update__btn--primario" data-setad-update-play>Atualizar na Play Store</button>' +
      '<button type="button" class="setad-app-update__btn setad-app-update__btn--secundario" data-setad-update-depois>Agora não</button>' +
      "</div></div>";

    var btnPlay = overlay.querySelector("[data-setad-update-play]");
    var btnDepois = overlay.querySelector("[data-setad-update-depois]");
    var playUrl = remota.playStoreUrl || PLAY_PADRAO;

    btnPlay.addEventListener("click", function () {
      abrirPlayStore(playUrl);
    });
    btnDepois.addEventListener("click", function () {
      marcarIgnorado(remota.versionCode);
      fecharModal(overlay);
    });

    document.body.appendChild(overlay);
  }

  function deveMostrar(remota, instalada) {
    if (!remota || !remota.versionCode) return false;
    if (remota.versionCode <= instalada.versionCode) return false;
    if (codigoIgnorado() >= remota.versionCode) return false;
    return true;
  }

  function verificar() {
    if (!isNative() || verificando || modalAberto) return;
    verificando = true;

    Promise.all([
      obterVersaoInstalada(),
      fetch(urlApi("/app/versao-android"), { credentials: "omit" })
        .then(function (r) {
          return r.json();
        })
        .catch(function () {
          return null;
        })
    ])
      .then(function (par) {
        var instalada = par[0];
        var dados = par[1];
        if (!dados || !dados.ok) return;
        var remota = {
          versionCode: parseInt(dados.versionCode, 10) || 0,
          versionName: dados.versionName || "",
          playStoreUrl: dados.playStoreUrl || PLAY_PADRAO
        };
        if (deveMostrar(remota, instalada)) {
          mostrarModal(remota);
        }
      })
      .finally(function () {
        verificando = false;
      });
  }

  function registrarRetornoApp() {
    var App =
      window.Capacitor &&
      window.Capacitor.Plugins &&
      window.Capacitor.Plugins.App;
    if (!App || !App.addListener) return;
    App.addListener("appStateChange", function (estado) {
      if (estado && estado.isActive) {
        verificar();
      }
    });
  }

  function iniciar() {
    if (!isNative()) return;
    verificar();
    registrarRetornoApp();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar);
  } else {
    iniciar();
  }
})();