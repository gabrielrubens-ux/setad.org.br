/**
 * Atalhos rápidos na home — somente app nativo (Capacitor).
 */
(function () {
  "use strict";

  function isNative() {
    return window.SETADNative && window.SETADNative.isNative();
  }

  function isHome() {
    var path = (location.pathname || "/").replace(/\/+$/, "") || "/";
    return path === "" || path === "/" || /\/index\.html$/i.test(path);
  }

  function buildDock() {
    if (document.getElementById("setad-app-acesso-rapido")) return;

    var nav = document.createElement("nav");
    nav.id = "setad-app-acesso-rapido";
    nav.className = "setad-app-acesso-rapido";
    nav.setAttribute("aria-label", "Acesso rápido no app");
    nav.innerHTML =
      '<a class="setad-app-acesso-rapido__link" href="/login-aluno.html">Área do aluno</a>' +
      '<a class="setad-app-acesso-rapido__link" href="/login-professor.html">Professor</a>' +
      '<a class="setad-app-acesso-rapido__link setad-app-acesso-rapido__link--destaque" href="/matricula/">Matrícula</a>';

    document.body.appendChild(nav);
  }

  function init() {
    if (!isNative() || !isHome()) return;
    buildDock();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();