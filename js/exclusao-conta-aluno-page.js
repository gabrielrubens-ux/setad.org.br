/**
 * Autosserviço: exclusão de conta do aluno (LGPD / Google Play).
 */
(function () {
  "use strict";

  var form = document.getElementById("formExcluirContaAluno");
  if (!form) return;

  var campoEmail = document.getElementById("exclusaoEmail");
  var campoSenha = document.getElementById("exclusaoSenha");
  var checkConfirmar = document.getElementById("exclusaoConfirmar");
  var erroEl = document.getElementById("exclusaoErro");
  var sucessoEl = document.getElementById("exclusaoSucesso");
  var btn = document.getElementById("btnExcluirConta");

  function limparMensagens() {
    if (erroEl) {
      erroEl.classList.remove("visible");
      erroEl.textContent = "";
    }
    if (sucessoEl) {
      sucessoEl.classList.remove("visible");
      sucessoEl.textContent = "";
    }
  }

  function preencherEmailSessao() {
    if (!campoEmail || typeof obterSessao !== "function") return;
    var sessao = obterSessao("aluno");
    if (sessao && sessao.email) {
      campoEmail.value = sessao.email;
    }
  }

  preencherEmailSessao();

  form.addEventListener("submit", function (evento) {
    evento.preventDefault();
    limparMensagens();

    var email = (campoEmail.value || "").trim().toLowerCase();
    var senha = campoSenha.value || "";
    var confirmar = checkConfirmar && checkConfirmar.checked;

    if (!email || senha.length < 6) {
      if (erroEl) {
        erroEl.textContent = "Informe e-mail e senha válidos.";
        erroEl.classList.add("visible");
      }
      return;
    }

    if (!confirmar) {
      if (erroEl) {
        erroEl.textContent = "Marque a caixa de confirmação para continuar.";
        erroEl.classList.add("visible");
      }
      return;
    }

    if (typeof authApiAtivo === "function" && authApiAtivo() && window.SETADApi) {
      btn.disabled = true;
      SETADApi.excluirContaAluno(email, senha, true)
        .then(function (resposta) {
          if (resposta && resposta.ok) {
            if (typeof encerrarSessao === "function") {
              encerrarSessao("aluno");
            }
            if (window.SETAD && typeof window.SETAD.clearSession === "function") {
              window.SETAD.clearSession();
            }
            if (sucessoEl) {
              sucessoEl.textContent =
                resposta.mensagem ||
                "Conta excluída. Você será redirecionado à página inicial.";
              sucessoEl.classList.add("visible");
            }
            form.reset();
            window.setTimeout(function () {
              window.location.href = "/";
            }, 3500);
            return;
          }
          if (erroEl) {
            erroEl.textContent = (resposta && resposta.erro) || "Não foi possível excluir a conta.";
            erroEl.classList.add("visible");
          }
        })
        .catch(function () {
          if (erroEl) {
            erroEl.textContent =
              "Falha de conexão com o servidor. Tente de novo ou escreva para recepcao@setad.org.br.";
            erroEl.classList.add("visible");
          }
        })
        .finally(function () {
          btn.disabled = false;
        });
      return;
    }

    if (erroEl) {
      erroEl.textContent =
        "Exclusão online exige conexão com o servidor do SETAD. Use o site em setad.org.br ou o aplicativo oficial.";
      erroEl.classList.add("visible");
    }
  });
})();