/**
 * Controlador da interface própria do app SETAD (app.html).
 * Abas por hash: #inicio · #assistir (ou #aovivo) · #biblia[/...] · #portal · #mais
 */
(function () {
  "use strict";

  var VIEWS = ["inicio", "assistir", "biblia", "portal", "mais"];
  var RADIO_URL = "https://boasnovasaac.jmvstream.com/live";
  var TV_EMBED = "https://player.jmvstream.com/lvw/LQQkxtAMXzxJcp0qLbfdJ4gYVZoag4";
  var TV_HLS = "https://cdn.live.br1.jmvstream.com/w/LVW-9375/LVW9375_6i0wPBCHYc/playlist.m3u8";
  var TV_POLL_MS = 60000;
  var CHAVE_VERSICULO = "setad_app_versiculo_dia_v2";
  /** Identificador único por instalação do app (cada download gera o seu). */
  var CHAVE_INSTALACAO = "setad_app_instalacao_id";
  var MENSAGEM_WHATSAPP = "Olá! Vim pelo app do SETAD e gostaria de atendimento.";

  var VERSICULOS_DO_DIA = [
    ["PSA", 119, 105], ["JHN", 3, 16], ["PRO", 3, 5], ["ISA", 41, 10], ["PHP", 4, 13],
    ["ROM", 8, 28], ["JOS", 1, 9], ["MAT", 11, 28], ["PSA", 23, 1], ["JER", 29, 11],
    ["2TI", 3, 16], ["HEB", 11, 1], ["MRK", 16, 15], ["ROM", 12, 2], ["PSA", 46, 1],
    ["JHN", 14, 6], ["1JN", 4, 8], ["GAL", 5, 22], ["EPH", 2, 8], ["MAT", 6, 33],
    ["PSA", 37, 5], ["ISA", 40, 31], ["1CO", 13, 4], ["LAM", 3, 22], ["PRO", 22, 6],
    ["JHN", 8, 32], ["ROM", 10, 17], ["COL", 3, 23], ["1PE", 5, 7], ["JAS", 1, 5],
    ["PSA", 91, 1]
  ];

  var estado = {
    view: null,
    tvAberta: false,
    radio: null,
    radioTocando: false
  };

  /** Atualiza selos “ao vivo” da TV (preenchido em iniciarTV). */
  var checarStatusTv = function () {};

  function isNative() {
    return !!(window.Capacitor &&
      window.Capacitor.isNativePlatform &&
      window.Capacitor.isNativePlatform());
  }

  function $all(sel) {
    return Array.prototype.slice.call(document.querySelectorAll(sel));
  }

  /* ---------- Navegação ---------- */
  function normalizarHashView(parte) {
    if (parte === "aovivo") return "assistir";
    return parte;
  }

  function rotear() {
    var partes = location.hash.replace(/^#/, "").split("/").filter(Boolean);
    var hashBruto = partes[0] || "inicio";
    if (hashBruto === "aovivo" && location.hash.replace(/^#/, "").split("/")[0] === "aovivo") {
      try {
        history.replaceState(null, "", "#assistir" + (partes.length > 1 ? "/" + partes.slice(1).join("/") : ""));
      } catch (_e) {}
    }
    var view = VIEWS.indexOf(normalizarHashView(hashBruto)) !== -1 ? normalizarHashView(hashBruto) : "inicio";

    if (view !== estado.view) {
      if (estado.view === "assistir") {
        fecharTV();
        if (window.SETADAppAssistir && window.SETADAppAssistir.pausarPlayer) {
          window.SETADAppAssistir.pausarPlayer();
        }
      }
      if (estado.view === "biblia" && window.SETADAppBiblia) window.SETADAppBiblia.sair();

      $all(".app-view").forEach(function (el) {
        el.hidden = el.getAttribute("data-view") !== view;
      });
      $all(".app-aba").forEach(function (aba) {
        var ativa = aba.getAttribute("data-aba") === view;
        aba.classList.toggle("app-aba--ativa", ativa);
        if (ativa) {
          aba.setAttribute("aria-current", "page");
        } else {
          aba.removeAttribute("aria-current");
        }
      });
      window.scrollTo(0, 0);
      estado.view = view;
    }

    if (view === "biblia" && window.SETADAppBiblia) {
      window.SETADAppBiblia.render(document.getElementById("appBiblia"), partes.slice(1));
    }

    if (view === "inicio" || view === "assistir") {
      checarStatusTv();
    }

    if (view === "assistir" && window.SETADAppAssistir && window.SETADAppAssistir.aoEntrarAba) {
      window.SETADAppAssistir.aoEntrarAba();
    }
  }

  function iniciarAbas() {
    $all(".app-aba").forEach(function (aba) {
      aba.addEventListener("click", function () {
        if (location.hash === aba.getAttribute("href")) {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      });
    });
    window.addEventListener("hashchange", rotear);
    rotear();
  }

  /* ---------- Rádio ---------- */
  function atualizarRadioUi(situacao) {
    $all("[data-radio-card]").forEach(function (card) {
      var btn = card.querySelector("[data-radio-toggle]");
      var status = card.querySelector("[data-radio-status]");
      if (status && !status.dataset.padrao) status.dataset.padrao = status.textContent;

      btn.classList.toggle("app-play--tocando", situacao === "tocando" || situacao === "carregando");
      btn.classList.toggle("app-play--carregando", situacao === "carregando");
      btn.setAttribute("aria-label", situacao === "parado" || situacao === "erro" ? "Tocar rádio" : "Pausar rádio");

      if (!status) return;
      if (situacao === "tocando") status.textContent = "Tocando agora";
      else if (situacao === "carregando") status.textContent = "Conectando…";
      else if (situacao === "erro") status.textContent = "Não foi possível conectar. Toque para tentar de novo.";
      else status.textContent = status.dataset.padrao;
    });
  }

  function obterRadio() {
    if (estado.radio) return estado.radio;
    var audio = new Audio();
    audio.preload = "none";
    audio.addEventListener("playing", function () {
      atualizarRadioUi("tocando");
    });
    audio.addEventListener("waiting", function () {
      if (estado.radioTocando) atualizarRadioUi("carregando");
    });
    audio.addEventListener("error", function () {
      if (!estado.radioTocando) return;
      estado.radioTocando = false;
      atualizarRadioUi("erro");
    });
    estado.radio = audio;
    return audio;
  }

  function tocarRadio() {
    fecharTV();
    var audio = obterRadio();
    estado.radioTocando = true;
    atualizarRadioUi("carregando");
    audio.src = RADIO_URL;
    var p = audio.play();
    if (p && p.catch) {
      p.catch(function () {
        estado.radioTocando = false;
        atualizarRadioUi("erro");
      });
    }
  }

  function pausarRadio() {
    if (!estado.radio) return;
    estado.radioTocando = false;
    estado.radio.pause();
    /* Stream ao vivo: descarta o buffer para retomar no ponto atual */
    estado.radio.removeAttribute("src");
    estado.radio.load();
    atualizarRadioUi("parado");
  }

  function iniciarRadio() {
    $all("[data-radio-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (estado.radioTocando) {
          pausarRadio();
        } else {
          tocarRadio();
        }
      });
    });
  }

  /* ---------- TV ao vivo ---------- */
  function abrirTV() {
    var player = document.getElementById("appPlayer");
    if (!player || estado.tvAberta) return;
    pausarRadio();

    var iframe = document.createElement("iframe");
    iframe.src = TV_EMBED;
    iframe.title = "TV Boas Novas ao vivo — canal 4.1";
    iframe.allow = "autoplay; fullscreen; picture-in-picture; encrypted-media";
    iframe.setAttribute("allowfullscreen", "");
    player.appendChild(iframe);
    document.getElementById("appPlayerCapa").hidden = true;
    estado.tvAberta = true;
  }

  function fecharTV() {
    if (!estado.tvAberta) return;
    var player = document.getElementById("appPlayer");
    var iframe = player && player.querySelector("iframe");
    if (iframe) iframe.remove();
    document.getElementById("appPlayerCapa").hidden = false;
    estado.tvAberta = false;
  }

  function analisarPlaylist(texto) {
    var linhas = String(texto || "").split("\n");
    var ultimo = null;
    for (var i = linhas.length - 1; i >= 0; i--) {
      var l = linhas[i].trim();
      if (l && l.charAt(0) !== "#") {
        ultimo = l;
        break;
      }
    }
    var seq = (texto.match(/#EXT-X-MEDIA-SEQUENCE:(\d+)/) || [])[1];
    return {
      seq: seq ? parseInt(seq, 10) : null,
      temSegmentos: /#EXTINF:/.test(texto),
      vod: /#EXT-X-ENDLIST/.test(texto),
      ultimo: ultimo
    };
  }

  function baixarPlaylistMedia() {
    return fetch(TV_HLS, { cache: "no-store" })
      .then(function (r) {
        if (!r.ok) throw new Error("master");
        return r.text();
      })
      .then(function (master) {
        var linha = master.split("\n").map(function (l) {
          return l.trim();
        }).find(function (l) {
          return l && l.charAt(0) !== "#" && /\.m3u8/i.test(l);
        });
        if (!linha) throw new Error("sem variante");
        var url = /^https?:/i.test(linha) ? linha : TV_HLS.replace(/[^/]+$/, "") + linha.replace(/^\//, "");
        return fetch(url, { cache: "no-store" });
      })
      .then(function (r) {
        if (!r.ok) throw new Error("media");
        return r.text();
      });
  }

  function verificarAoVivo() {
    return baixarPlaylistMedia()
      .then(function (t1) {
        var a = analisarPlaylist(t1);
        if (!a.temSegmentos || a.vod || a.seq === null) return false;
        return new Promise(function (ok) {
          setTimeout(ok, 4000);
        })
          .then(baixarPlaylistMedia)
          .then(function (t2) {
            var b = analisarPlaylist(t2);
            if (!b.temSegmentos || b.vod || b.seq === null) return false;
            return b.seq > a.seq || (b.seq === a.seq && b.ultimo !== a.ultimo);
          });
      })
      .catch(function () {
        return false;
      });
  }

  function atualizarTvUi(aoVivo) {
    $all("[data-tv-selo]").forEach(function (selo) {
      selo.textContent = aoVivo ? "Ao vivo" : "Fora do ar";
      selo.classList.toggle("app-selo--vivo", aoVivo);
      selo.classList.toggle("app-selo--offline", !aoVivo);
    });
    $all("[data-tv-texto]").forEach(function (el) {
      el.textContent = aoVivo
        ? "Transmissão ao vivo agora — toque para assistir"
        : "Sem transmissão no momento. Você pode abrir o player mesmo assim.";
    });
  }

  function iniciarTV() {
    var capa = document.getElementById("appPlayerCapa");
    if (capa) capa.addEventListener("click", abrirTV);

    function checar() {
      if (document.hidden) return;
      verificarAoVivo().then(atualizarTvUi);
    }
    checarStatusTv = checar;
    checar();
    setInterval(checar, TV_POLL_MS);
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) checar();
    });
  }

  /* ---------- Conteúdo da home ---------- */

  function obterIdInstalacaoApp() {
    try {
      var id = localStorage.getItem(CHAVE_INSTALACAO);
      if (id && String(id).length >= 8) return id;
      if (typeof crypto !== "undefined" && crypto.randomUUID) {
        id = crypto.randomUUID();
      } else {
        id =
          "setad-" +
          Date.now().toString(36) +
          "-" +
          Math.random().toString(36).slice(2, 12);
      }
      localStorage.setItem(CHAVE_INSTALACAO, id);
      return id;
    } catch (_e) {
      return "setad-anon-" + Math.random().toString(36).slice(2, 12);
    }
  }

  function sortearIndiceVersiculo(total) {
    if (total <= 1) return 0;
    if (typeof crypto !== "undefined" && crypto.getRandomValues) {
      var limite = Math.floor(4294967296 / total) * total;
      var buf = new Uint32Array(1);
      do {
        crypto.getRandomValues(buf);
      } while (buf[0] >= limite);
      return buf[0] % total;
    }
    return Math.floor(Math.random() * total);
  }

  /** Versículo do dia: sorteio no aparelho, fixo até mudar a data local; cada instalação do app tem o seu. */
  function escolherRefVersiculoDoDia() {
    obterIdInstalacaoApp();
    var indice = sortearIndiceVersiculo(VERSICULOS_DO_DIA.length);
    return { ref: VERSICULOS_DO_DIA[indice], indice: indice };
  }

  function iniciarVersiculo() {
    var hoje = new Date();
    var chaveData = hoje.getFullYear() + "-" + (hoje.getMonth() + 1) + "-" + hoje.getDate();
    var textoEl = document.getElementById("appVersiculoTexto");
    var refEl = document.getElementById("appVersiculoRef");
    if (!textoEl || !refEl) return;

    function mostrar(v) {
      textoEl.textContent = "“" + v.texto + "”";
      refEl.textContent = v.referencia;
    }

    try {
      var salvo = JSON.parse(localStorage.getItem(CHAVE_VERSICULO) || "null");
      if (salvo && salvo.data === chaveData && salvo.texto && salvo.referencia) {
        mostrar(salvo);
        return;
      }
    } catch (_e) {}

    if (!window.SETADAppBiblia) return;
    var escolha = escolherRefVersiculoDoDia();
    var ref = escolha.ref;

    window.SETADAppBiblia.obterVersiculo(ref[0], ref[1], ref[2])
      .then(function (v) {
        mostrar(v);
        try {
          localStorage.setItem(
            CHAVE_VERSICULO,
            JSON.stringify({
              data: chaveData,
              texto: v.texto,
              referencia: v.referencia,
              indice: escolha.indice,
              instalacao: obterIdInstalacaoApp()
            })
          );
        } catch (_e) {}
      })
      .catch(function () {});
  }

  function iniciarLinks() {
    $all("[data-whatsapp]").forEach(function (a) {
      a.href =
        "https://api.whatsapp.com/send?phone=559180582801&text=" + encodeURIComponent(MENSAGEM_WHATSAPP);
    });
    var versao = (window.SETAD_CONFIG && window.SETAD_CONFIG.NATIVE_APP_VERSION) || "";
    $all("[data-app-versao]").forEach(function (el) {
      el.textContent = versao ? "· versão " + versao : "";
    });

    var linkPlay =
      "https://play.google.com/store/apps/details?id=org.setad.seminario";
    $all("[data-compartilhar-app]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var texto =
          "Conheça o app SETAD — portal do Seminário Teológico da Assembleia de Deus em Belém.";
        if (navigator.share) {
          navigator.share({ title: "SETAD", text: texto, url: linkPlay }).catch(function () {});
          return;
        }
        window.open(linkPlay, "_blank", "noopener,noreferrer");
      });
    });
  }

  /* Cache do site (service worker) não deve servir arquivos antigos dentro do app */
  function desativarServiceWorkerNoApp() {
    if (!isNative() || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.getRegistrations().then(function (regs) {
      regs.forEach(function (r) {
        r.unregister();
      });
    }).catch(function () {});
    if (window.caches && caches.keys) {
      caches.keys().then(function (chaves) {
        chaves.forEach(function (k) {
          if (k.indexOf("setad-") === 0) caches.delete(k);
        });
      }).catch(function () {});
    }
  }

  function garantirMidiaParadaNaAbertura() {
    fecharTV();
    pausarRadio();
  }

  desativarServiceWorkerNoApp();
  garantirMidiaParadaNaAbertura();
  iniciarLinks();
  iniciarRadio();
  iniciarTV();
  iniciarAbas();
  iniciarVersiculo();
})();
