/**
 * Ponte Capacitor — detecta app nativo e gerencia token de autenticação.
 */
(function () {
  "use strict";

  var TOKEN_KEY = "setad_auth_token";

  function isNative() {
    return !!(window.Capacitor &&
      window.Capacitor.isNativePlatform &&
      window.Capacitor.isNativePlatform());
  }

  function getApiBase() {
    if (!isNative()) {
      return "/api";
    }

    var config = window.SETAD_CONFIG || {};
    if (config.API_BASE) {
      return String(config.API_BASE).replace(/\/$/, "");
    }

    return null;
  }

  function getToken() {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch (_e) {
      return null;
    }
  }

  function setToken(token) {
    try {
      if (token) {
        localStorage.setItem(TOKEN_KEY, token);
      } else {
        localStorage.removeItem(TOKEN_KEY);
      }
    } catch (_e) {}
  }

  function initNativeUi() {
    if (!isNative()) return;

    document.documentElement.classList.add("setad-native-app");

    if (window.Capacitor && window.Capacitor.Plugins) {
      var raiz = document.documentElement.classList;
      var interfaceApp =
        raiz.contains("setad-app-shell") ||
        raiz.contains("setad-app-portal") ||
        raiz.contains("setad-app-matricula") ||
        raiz.contains("setad-app-polos");
      var StatusBar = window.Capacitor.Plugins.StatusBar;
      if (StatusBar && StatusBar.setBackgroundColor) {
        StatusBar.setBackgroundColor({ color: interfaceApp ? "#ffffff" : "#23406b" });
      }
      if (StatusBar && StatusBar.setStyle) {
        /* Capacitor: LIGHT = ícones escuros (fundo claro); DARK = ícones claros (fundo escuro) */
        StatusBar.setStyle({ style: interfaceApp ? "LIGHT" : "DARK" });
      }

      /* Splash nativo: ocultado por js/app-splash-intro.js após a animação de abertura */

      var App = window.Capacitor.Plugins.App;
      if (App && App.addListener) {
        App.addListener("backButton", function () {
          var path = (window.location.pathname || "/").replace(/\/+$/, "") || "/";
          var hash = window.location.hash || "";
          var naHome =
            path === "" ||
            path === "/" ||
            /\/index\.html$/i.test(path) ||
            (/\/app\.html$/i.test(path) && (hash === "" || hash === "#" || hash === "#inicio"));
          if (naHome) {
            App.exitApp();
            return;
          }
          if (window.history.length > 1) {
            window.history.back();
          } else {
            window.location.href = "/app.html";
          }
        });
      }
    }
  }

  window.SETADNative = {
    isNative: isNative,
    getApiBase: getApiBase,
    getToken: getToken,
    setToken: setToken,
    initNativeUi: initNativeUi
  };

  function carregarAvisoAtualizacaoLoja() {
    if (!isNative()) return;
    if (document.querySelector('script[src*="app-atualizacao-loja.js"]')) return;
    var script = document.createElement("script");
    script.src = "/js/app-atualizacao-loja.js";
    script.defer = true;
    document.head.appendChild(script);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      initNativeUi();
      carregarAvisoAtualizacaoLoja();
    });
  } else {
    initNativeUi();
    carregarAvisoAtualizacaoLoja();
  }
})();
