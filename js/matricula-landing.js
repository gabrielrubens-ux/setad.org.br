/* Landing matricula/index.html — escolha do curso abre a inscrição em tela dedicada (app/site). */
(function () {
  "use strict";

  function sufixoPreviewMatriculaApp() {
    try {
      if (localStorage.getItem("setad_preview_app_matricula") === "1") {
        return "&setad_app_matricula=1";
      }
    } catch (_e) { /* ignore */ }
    return "";
  }

  function urlInscricao(moduloId) {
    return (
      "inscricao.html?modulo=" +
      encodeURIComponent(moduloId) +
      sufixoPreviewMatriculaApp()
    );
  }

  document.addEventListener("DOMContentLoaded", function () {
    var params = new URLSearchParams(window.location.search);
    var moduloUrl = params.get("modulo");
    if (moduloUrl === "medio" || moduloUrl === "avancado") {
      window.location.replace(urlInscricao(moduloUrl));
      return;
    }

    var cards = document.querySelectorAll(".plano-card[data-modulo]");
    if (!cards.length) return;

    cards.forEach(function (card) {
      var moduloId = card.dataset.modulo;
      if (!moduloId) return;

      function abrirInscricao() {
        window.location.href = urlInscricao(moduloId);
      }

      card.addEventListener("click", function (evento) {
        if (evento.target.closest(".plano-card__btn")) return;
        abrirInscricao();
      });

      var botao = card.querySelector(".plano-card__btn");
      if (botao) {
        botao.addEventListener("click", function (evento) {
          evento.stopPropagation();
          abrirInscricao();
        });
      }
    });
  });
})();