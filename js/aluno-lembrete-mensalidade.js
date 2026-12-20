/**
 * Lembretes de mensalidade no app (notificações locais + destaque no painel).
 * Vencimento: dia 5 de cada mês; avisos nos dias 4 e 5.
 */
(function () {
  "use strict";

  var IDS_LOCAL = { vespera: 504, vencimento: 505 };
  var STORAGE_ULTIMO_PUSH = "setad_lembrete_mensalidade_push_ids";

  function esc(texto) {
    return String(texto || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function listarNotificacoes() {
    if (typeof setadGetCache === "function") {
      var lista = setadGetCache("notificacoesAluno");
      if (Array.isArray(lista)) return lista.slice();
    }
    return [];
  }

  function pluginLocalNotifications() {
    if (!window.Capacitor || !window.Capacitor.Plugins) return null;
    return window.Capacitor.Plugins.LocalNotifications || null;
  }

  function agendarNotificacoesLocaisMensalidade() {
    if (!window.SETADNative || !SETADNative.isNative()) return;
    var LocalNotifications = pluginLocalNotifications();
    if (!LocalNotifications) return;

    LocalNotifications.requestPermissions().then(function (res) {
      if (!res || (res.display !== "granted" && res.display !== "prompt")) return;

      var hora = 9;
      var minuto = 0;

      LocalNotifications.schedule({
        notifications: [
          {
            id: IDS_LOCAL.vespera,
            title: "SETAD — Mensalidade",
            body: "Amanhã, dia 5, é a data de pagamento da mensalidade. Confira em Pagamentos.",
            schedule: {
              on: { day: 4, hour: hora, minute: minuto },
              repeats: true,
              every: "month"
            },
            channelId: "setad-financeiro"
          },
          {
            id: IDS_LOCAL.vencimento,
            title: "SETAD — Mensalidade",
            body: "Hoje, dia 5, é a data de pagamento da mensalidade. Confira em Pagamentos.",
            schedule: {
              on: { day: 5, hour: hora, minute: minuto },
              repeats: true,
              every: "month"
            },
            channelId: "setad-financeiro"
          }
        ]
      }).catch(function () {});

      if (LocalNotifications.createChannel) {
        LocalNotifications.createChannel({
          id: "setad-financeiro",
          name: "Mensalidades",
          description: "Lembretes de pagamento de mensalidade",
          importance: 4,
          visibility: 1
        }).catch(function () {});
      }
    });
  }

  function idsJaExibidos() {
    try {
      var raw = localStorage.getItem(STORAGE_ULTIMO_PUSH);
      if (!raw) return {};
      return JSON.parse(raw) || {};
    } catch (_e) {
      return {};
    }
  }

  function marcarIdExibido(id) {
    var mapa = idsJaExibidos();
    mapa[id] = true;
    try {
      localStorage.setItem(STORAGE_ULTIMO_PUSH, JSON.stringify(mapa));
    } catch (_e) {}
  }

  function exibirPushNotificacaoServidor(notif) {
    if (!notif || !notif.id) return;
    var mapa = idsJaExibidos();
    if (mapa[notif.id]) return;

    if (window.SETADNative && SETADNative.isNative()) {
      var LocalNotifications = pluginLocalNotifications();
      if (LocalNotifications) {
        LocalNotifications.schedule({
          notifications: [
            {
              id: 50000 + Math.abs(hashSimples(notif.id)) % 10000,
              title: notif.titulo || "SETAD — Mensalidade",
              body: notif.mensagem || "Lembrete de mensalidade.",
              schedule: { at: new Date(Date.now() + 1500) },
              channelId: "setad-financeiro"
            }
          ]
        }).catch(function () {});
      }
    }
    marcarIdExibido(notif.id);
  }

  function hashSimples(str) {
    var h = 0;
    for (var i = 0; i < str.length; i++) {
      h = (h << 5) - h + str.charCodeAt(i);
      h |= 0;
    }
    return h;
  }

  function renderizarDestaqueMensalidade(sessao) {
    var alvo =
      document.getElementById("alunoLembreteMensalidadeDestaque") ||
      document.getElementById("pagamentosAlunoContainer");
    if (!alvo) return;

    var existente = document.getElementById("alunoLembreteMensalidadeDestaque");
    if (!existente && alvo.id === "pagamentosAlunoContainer") {
      existente = document.createElement("div");
      existente.id = "alunoLembreteMensalidadeDestaque";
      existente.className = "aluno-lembrete-mensalidade";
      existente.setAttribute("role", "status");
      alvo.insertBefore(existente, alvo.firstChild);
    } else if (!existente) {
      return;
    }

    var lista = listarNotificacoes().filter(function (n) {
      return n && n.tipo === "mensalidade_lembrete" && !n.lida;
    });

    if (lista.length === 0) {
      existente.innerHTML = "";
      existente.classList.remove("aluno-lembrete-mensalidade--visivel");
      return;
    }

    var principal = lista[0];
    existente.classList.add("aluno-lembrete-mensalidade--visivel");
    existente.innerHTML =
      '<div class="aluno-lembrete-mensalidade__caixa">' +
      '<p class="aluno-lembrete-mensalidade__titulo">' +
      esc(principal.titulo || "Lembrete de mensalidade") +
      "</p>" +
      '<p class="aluno-lembrete-mensalidade__texto">' +
      esc(principal.mensagem) +
      "</p>" +
      '<button type="button" class="btn btn--secondary btn--sm" data-notif-id="' +
      esc(principal.id) +
      '" id="btnDispensarLembreteMensalidade">Entendi</button>' +
      "</div>";

    exibirPushNotificacaoServidor(principal);

    var btn = document.getElementById("btnDispensarLembreteMensalidade");
    if (btn && window.SETADApi && SETADApi.patch) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-notif-id");
        SETADApi.patch("/notificacoes-aluno/" + encodeURIComponent(id) + "/lida", {}).then(
          function (res) {
            if (res && res.ok && window.SETAD && SETAD.cache) {
              SETAD.cache.notificacoesAluno = (listarNotificacoes() || []).map(function (n) {
                if (n.id === id) {
                  n.lida = true;
                }
                return n;
              });
            }
            renderizarDestaqueMensalidade(sessao);
          }
        );
      });
    }
  }

  function processarNotificacoesDoServidor() {
    listarNotificacoes()
      .filter(function (n) {
        return n && n.tipo === "mensalidade_lembrete" && !n.lida;
      })
      .slice(0, 3)
      .forEach(exibirPushNotificacaoServidor);
  }

  function inicializarLembretesMensalidadeAluno(sessao) {
    agendarNotificacoesLocaisMensalidade();
    renderizarDestaqueMensalidade(sessao);
    processarNotificacoesDoServidor();

    window.addEventListener("setad-dados-atualizados", function () {
      renderizarDestaqueMensalidade(sessao);
      processarNotificacoesDoServidor();
    });
  }

  window.inicializarLembretesMensalidadeAluno = inicializarLembretesMensalidadeAluno;
})();