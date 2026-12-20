/**
 * Credenciais padrão de teste do portal (aluno e professor).
 * Devem coincidir com server/conta-teste-colaboradores.js e variáveis de ambiente da API.
 */
(function () {
  "use strict";

  var CONTA_COLABORADORES = {
    email: "teste.portal@setad.org.br",
    senha: "SetadPortal2025",
    nome: "Colaborador SETAD (teste portal)"
  };

  function correspondeContaColaboradores(email, senha) {
    if (!email || senha === undefined || senha === null) return false;
    return (
      String(email).trim().toLowerCase() === CONTA_COLABORADORES.email &&
      String(senha) === CONTA_COLABORADORES.senha
    );
  }

  function montarAvisoLoginColaboradores() {
    var alvo = document.getElementById("avisoAcessoTesteColaboradores");
    if (!alvo) return;

    alvo.innerHTML =
      "<strong>Acesso de teste — colaboradores SETAD</strong><br><br>" +
      "Use a <strong>mesma conta</strong> na área do aluno e do professor (dados fictícios).<br>" +
      "E-mail: <code>" + CONTA_COLABORADORES.email + "</code><br>" +
      "Senha: <code>" + CONTA_COLABORADORES.senha + "</code>";
  }

  window.SETADContaTestePortal = {
    colaboradores: CONTA_COLABORADORES,
    correspondeContaColaboradores: correspondeContaColaboradores,
    montarAvisoLoginColaboradores: montarAvisoLoginColaboradores
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", montarAvisoLoginColaboradores);
  } else {
    montarAvisoLoginColaboradores();
  }
})();