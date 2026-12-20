/**
 * Aba Assistir — lista do canal SETAD no YouTube, player embutido, anotações locais.
 */
(function () {
  "use strict";

  var CHAVE_NOTAS = "setad_app_youtube_notas";
  var CANAL_URL = "https://www.youtube.com/@SETAD-BELEM";
  var VIDEOS_RESERVA = [
    { id: "PKYh91uy8CM", titulo: "Podcast — Simpósio Teológico" },
    { id: "vgRjtrv5kBE", titulo: "Recap Feira do Livro Cristão" },
    { id: "Ggdj2vUXyAw", titulo: "Highlights Feira do Livro Cristão" },
    { id: "TY3I16m9wjo", titulo: "SETAD no YouTube" },
    { id: "1dL_z1FpZ6o", titulo: "Feira do Livro Cristão" }
  ];
  var estado = {
    videos: [],
    videoAtivo: null,
    carregado: false,
    carregando: false
  };

  function apiUrl(caminho) {
    var base = "/api";
    if (window.SETADNative && typeof window.SETADNative.getApiBase === "function") {
      var nativa = window.SETADNative.getApiBase();
      if (nativa) base = nativa;
    }
    return base.replace(/\/$/, "") + caminho;
  }

  function $(sel, raiz) {
    return (raiz || document).querySelector(sel);
  }

  function lerNotas() {
    try {
      var raw = localStorage.getItem(CHAVE_NOTAS);
      return raw ? JSON.parse(raw) : {};
    } catch (_e) {
      return {};
    }
  }

  function salvarNota(videoId, texto) {
    var mapa = lerNotas();
    var t = String(texto || "").trim();
    if (t) mapa[videoId] = t;
    else delete mapa[videoId];
    try {
      localStorage.setItem(CHAVE_NOTAS, JSON.stringify(mapa));
    } catch (_e) {}
  }

  function montarVideoBasico(item) {
    var id = item.id;
    return {
      id: id,
      titulo: item.titulo || "Vídeo SETAD",
      publicado: item.publicado || null,
      thumbnail: item.thumbnail || "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg",
      url: item.url || "https://www.youtube.com/watch?v=" + encodeURIComponent(id),
      embedUrl:
        item.embedUrl ||
        "https://www.youtube-nocookie.com/embed/" + id + "?playsinline=1&rel=0"
    };
  }

  function formatarData(iso) {
    if (!iso) return "";
    try {
      var d = new Date(iso);
      if (isNaN(d.getTime())) return "";
      return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
    } catch (_e2) {
      return "";
    }
  }

  function pausarPlayer() {
    var frame = $("#appYtEmbed");
    if (frame) frame.removeAttribute("src");
    estado.videoAtivo = null;
    var detalhe = $("#appYtDetalhe");
    if (detalhe) detalhe.hidden = true;
    $allYt(".app-yt-item").forEach(function (btn) {
      btn.setAttribute("aria-expanded", "false");
    });
  }

  function $allYt(sel) {
    return Array.prototype.slice.call(document.querySelectorAll(sel));
  }

  function abrirVideo(video) {
    if (!video || !video.id) return;
    estado.videoAtivo = video.id;
    var detalhe = $("#appYtDetalhe");
    var titulo = $("#appYtDetalheTitulo");
    var frame = $("#appYtEmbed");
    var notas = $("#appYtNotas");
    if (titulo) titulo.textContent = video.titulo || "Vídeo SETAD";
    if (frame) {
      frame.src =
        video.embedUrl ||
        "https://www.youtube-nocookie.com/embed/" + video.id + "?playsinline=1&rel=0";
    }
    if (notas) {
      var mapa = lerNotas();
      notas.value = mapa[video.id] || "";
    }
    if (detalhe) {
      detalhe.hidden = false;
      detalhe.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    $allYt(".app-yt-item").forEach(function (btn) {
      var id = btn.getAttribute("data-video-id");
      btn.setAttribute("aria-expanded", id === video.id ? "true" : "false");
      btn.classList.toggle("app-yt-item--ativo", id === video.id);
    });

    var abrir = $("#appYtAbrir");
    if (abrir) {
      abrir.onclick = function () {
        var url = video.url || ("https://www.youtube.com/watch?v=" + video.id);
        window.open(url, "_blank", "noopener,noreferrer");
      };
    }
    var compartilhar = $("#appYtCompartilhar");
    if (compartilhar) {
      compartilhar.onclick = function () {
        var url = video.url || ("https://www.youtube.com/watch?v=" + video.id);
        var texto = (video.titulo || "Vídeo SETAD") + " — SETAD Belém";
        if (navigator.share) {
          navigator.share({ title: video.titulo, text: texto, url: url }).catch(function () {});
          return;
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(function () {
            compartilhar.textContent = "Link copiado!";
            window.setTimeout(function () {
              compartilhar.textContent = "Compartilhar";
            }, 2000);
          });
          return;
        }
        window.open(url, "_blank", "noopener,noreferrer");
      };
    }
  }

  function renderLista(videos) {
    var lista = $("#appYtLista");
    var status = $("#appYtStatus");
    if (!lista) return;
    lista.innerHTML = "";
    if (!videos.length) {
      if (status) status.textContent = "Nenhum vídeo encontrado no canal.";
      return;
    }
    if (status) status.textContent = videos.length + " vídeo(s) recentes";
    videos.forEach(function (video) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "app-yt-item";
      btn.setAttribute("data-video-id", video.id);
      btn.setAttribute("aria-expanded", "false");
      var data = formatarData(video.publicado);
      btn.innerHTML =
        '<span class="app-yt-item__thumb"><img src="' +
        (video.thumbnail || "") +
        '" alt="" loading="lazy" decoding="async" width="120" height="68"></span>' +
        '<span class="app-yt-item__textos"><strong class="app-yt-item__titulo"></strong>' +
        (data ? '<small class="app-yt-item__data">' + data + "</small>" : "") +
        "</span>";
      btn.querySelector(".app-yt-item__titulo").textContent = video.titulo;
      btn.addEventListener("click", function () {
        if (estado.videoAtivo === video.id && $("#appYtDetalhe") && !$("#appYtDetalhe").hidden) {
          pausarPlayer();
          return;
        }
        abrirVideo(video);
      });
      lista.appendChild(btn);
    });
  }

  function mostrarErro(msg) {
    var status = $("#appYtStatus");
    if (status) status.textContent = msg;
    var lista = $("#appYtLista");
    if (lista) lista.innerHTML = "";
  }

  function carregarVideos() {
    if (estado.carregando) return;
    if (estado.carregado && estado.videos.length) return;
    estado.carregando = true;
    var status = $("#appYtStatus");
    if (status) status.textContent = "Carregando vídeos…";
    fetch(apiUrl("/app/youtube-setad"))
      .then(function (r) {
        return r.json().then(function (body) {
          if (!r.ok || !body.ok) throw new Error((body && body.erro) || "Falha ao carregar");
          return body;
        });
      })
      .then(function (body) {
        estado.videos = body.videos || [];
        estado.carregado = true;
        renderLista(estado.videos);
        var linkCanal = $("#appYtCanal");
        if (linkCanal && body.canal && body.canal.url) linkCanal.href = body.canal.url;
      })
      .catch(function () {
        estado.videos = VIDEOS_RESERVA.map(montarVideoBasico);
        estado.carregado = true;
        renderLista(estado.videos);
        if (status) {
          status.textContent =
            estado.videos.length +
            " vídeo(s) — lista reserva (conecte à internet para atualizar do canal).";
        }
      })
      .finally(function () {
        estado.carregando = false;
      });
  }

  function iniciarNotas() {
    var notas = $("#appYtNotas");
    if (!notas) return;
    var timer = null;
    notas.addEventListener("input", function () {
      if (!estado.videoAtivo) return;
      clearTimeout(timer);
      timer = setTimeout(function () {
        salvarNota(estado.videoAtivo, notas.value);
      }, 400);
    });
    notas.addEventListener("blur", function () {
      if (estado.videoAtivo) salvarNota(estado.videoAtivo, notas.value);
    });
  }

  function aoEntrarAba() {
    carregarVideos();
  }

  function iniciar() {
    var linkCanal = $("#appYtCanal");
    if (linkCanal && !linkCanal.getAttribute("href")) linkCanal.href = CANAL_URL;
    iniciarNotas();
    var fechar = $("#appYtFechar");
    if (fechar) fechar.addEventListener("click", pausarPlayer);
  }

  window.SETADAppAssistir = {
    aoEntrarAba: aoEntrarAba,
    pausarPlayer: pausarPlayer,
    recarregar: function () {
      estado.carregado = false;
      carregarVideos();
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar);
  } else {
    iniciar();
  }
})();