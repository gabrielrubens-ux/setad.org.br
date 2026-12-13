/**
 * Ativa interface leve no app nativo (sem afetar o site no navegador).
 */
(function () {
  "use strict";

  function isNative() {
    return !!(window.Capacitor &&
      window.Capacitor.isNativePlatform &&
      window.Capacitor.isNativePlatform());
  }

  function aplicar() {
    if (!isNative()) return;

    document.documentElement.classList.add("setad-native-lite");

    if (document.body && document.body.classList.contains("pagina-inicial")) {
      document.body.classList.add("landing-intro--encerrado");
    }
  }

  aplicar();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", aplicar);
  }
})();