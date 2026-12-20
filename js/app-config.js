/**
 * Configuração do app SETAD — web, PWA e Capacitor.
 * Altere SETAD_API_BASE antes de gerar o APK para apontar ao servidor em produção.
 */
(function () {
  "use strict";

  window.SETAD_CONFIG = {
    /**
     * API do app nativo (Capacitor) — usada só no Android/iOS.
     * Web/PWA no navegador continua usando /api relativo ao mesmo servidor.
     * Teste local no celular: "http://192.168.0.10:3456/api"
     */
    API_BASE: "https://setad.org.br/api",

    SITE_URL: "https://setad.org.br",
    APP_NAME: "SETAD",
    /** Versão exibida no app nativo; alinhar com android/app/build.gradle (versionName). */
    NATIVE_APP_VERSION: "1.0.12",
    /** versionCode do APK; alinhar com build.gradle e config/versao-app-android.json. */
    NATIVE_APP_VERSION_CODE: 13,
    THEME_COLOR: "#23406b"
  };

  /* Interface própria do app: sem painel flutuante de acessibilidade do site */
  if (document.documentElement.classList.contains("setad-app-shell")) return;
  if (document.documentElement.classList.contains("setad-app-portal")) return;
  if (document.documentElement.classList.contains("setad-app-matricula")) return;
  if (document.documentElement.classList.contains("setad-app-polos")) return;
  if (/(?:^|[?&])setad_app_matricula=1(?:&|$)/.test(location.search || "")) return;
  if (/(?:^|[?&])setad_app_polos=1(?:&|$)/.test(location.search || "")) return;

  if (document.documentElement.dataset.setadMobileViewportInit === "1") {
    /* viewport já inicializado no <head> */
  } else if (!document.querySelector('script[src*="setad-viewport-boot"]')) {
    var boot = document.createElement("script");
    boot.src = "/js/setad-viewport-boot.js";
    boot.async = false;
    document.head.appendChild(boot);
  }

  if (!document.querySelector('script[src*="setad-acessibilidade.js"]')) {
    var a11y = document.createElement("script");
    a11y.src = "/js/setad-acessibilidade.js";
    a11y.defer = true;
    document.head.appendChild(a11y);
  }
})();
