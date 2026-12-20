/**
 * Gera imagem padrão do versículo do dia e compartilha (WhatsApp, Instagram ou sistema).
 */
(function () {
  "use strict";

  var LARGURA = 1080;
  var ALTURA = 1350;
  var LOGO_SRC = "/assets/images/marca-dagua-setad.png";
  var BADGE_PLAY_SRC = "/assets/images/compartilhar/badge-google-play.svg";
  var BADGE_APPLE_SRC = "/assets/images/compartilhar/badge-apple-store.svg";
  var PACOTE_PLAY = "org.setad.seminario";
  var imagensCache = {};
  var imagensCarregando = {};

  function $(id) {
    return document.getElementById(id);
  }

  function obterVersiculoDaTela() {
    var textoEl = $("appVersiculoTexto");
    var refEl = $("appVersiculoRef");
    if (!textoEl || !refEl) return null;
    var texto = (textoEl.textContent || "").replace(/^[“"]|[”"]$/g, "").trim();
    var referencia = (refEl.textContent || "").trim();
    if (!texto || !referencia) return null;
    return { texto: texto, referencia: referencia };
  }

  function obterUrlsCompartilhar() {
    var cfg = window.SETAD_CONFIG || {};
    var site = String(cfg.SITE_URL || "https://setad.org.br").replace(/\/$/, "");
    var play =
      (cfg.PLAY_STORE_URL || "").replace(/\/$/, "") ||
      "https://play.google.com/store/apps/details?id=" + PACOTE_PLAY;
    var apple = String(cfg.APP_STORE_URL || site).replace(/\/$/, "");
    return { site: site, play: play, apple: apple };
  }

  function carregarImagem(src) {
    if (imagensCache[src]) return Promise.resolve(imagensCache[src]);
    if (imagensCarregando[src]) return imagensCarregando[src];
    imagensCarregando[src] = new Promise(function (resolve, reject) {
      var img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = function () {
        imagensCache[src] = img;
        resolve(img);
      };
      img.onerror = function () {
        reject(new Error("Imagem não carregou: " + src));
      };
      img.src = src;
    });
    return imagensCarregando[src];
  }

  function quebrarLinhas(ctx, texto, larguraMax) {
    var palavras = texto.split(/\s+/).filter(Boolean);
    var linhas = [];
    var linha = "";
    palavras.forEach(function (palavra) {
      var teste = linha ? linha + " " + palavra : palavra;
      if (ctx.measureText(teste).width > larguraMax && linha) {
        linhas.push(linha);
        linha = palavra;
      } else {
        linha = teste;
      }
    });
    if (linha) linhas.push(linha);
    return linhas;
  }

  function tamanhoFonteVersiculo(numCaracteres) {
    if (numCaracteres > 180) return 38;
    if (numCaracteres > 120) return 44;
    if (numCaracteres > 80) return 50;
    return 56;
  }

  function desenharFundo(ctx) {
    var g = ctx.createLinearGradient(0, 0, LARGURA, ALTURA);
    g.addColorStop(0, "#23406b");
    g.addColorStop(0.42, "#1a3256");
    g.addColorStop(1, "#0d141a");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, LARGURA, ALTURA);

    var glow = ctx.createRadialGradient(LARGURA * 0.18, ALTURA * 0.88, 0, LARGURA * 0.18, ALTURA * 0.88, LARGURA * 0.55);
    glow.addColorStop(0, "rgba(103, 61, 230, 0.42)");
    glow.addColorStop(0.7, "rgba(103, 61, 230, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, LARGURA, ALTURA);

    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 2;
    roundRect(ctx, 48, 48, LARGURA - 96, ALTURA - 96, 32);
    ctx.stroke();
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function gerarCanvas(dados) {
    return Promise.all([
      carregarImagem(LOGO_SRC),
      carregarImagem(BADGE_PLAY_SRC),
      carregarImagem(BADGE_APPLE_SRC)
    ]).then(function (imagens) {
      var logo = imagens[0];
      var badgePlay = imagens[1];
      var badgeApple = imagens[2];
      var urls = obterUrlsCompartilhar();

      var canvas = document.createElement("canvas");
      canvas.width = LARGURA;
      canvas.height = ALTURA;
      var ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas indisponível");

      desenharFundo(ctx);

      var logoLargura = 280;
      var proporcao = logo.naturalHeight / logo.naturalWidth || 0.45;
      var logoAltura = logoLargura * proporcao;
      ctx.drawImage(logo, (LARGURA - logoLargura) / 2, 88, logoLargura, logoAltura);

      ctx.textAlign = "center";
      var citacao = "“" + dados.texto + "”";
      var tamanho = tamanhoFonteVersiculo(citacao.length);
      ctx.font = '600 ' + tamanho + 'px "Outfit", Georgia, serif';
      ctx.fillStyle = "#ffffff";
      var linhas = quebrarLinhas(ctx, citacao, LARGURA - 180);
      var alturaLinha = tamanho * 1.28;
      var topoZona = 88 + logoAltura + 28;
      var fimZona = 1095;
      var areaTextoCentro = topoZona + (fimZona - topoZona) * 0.34;
      var yInicio = areaTextoCentro - ((linhas.length - 1) * alturaLinha) / 2;
      linhas.forEach(function (ln, i) {
        ctx.fillText(ln, LARGURA / 2, yInicio + i * alturaLinha);
      });

      ctx.font = '800 36px "Outfit", system-ui, sans-serif';
      ctx.fillStyle = "#d9b44a";
      ctx.fillText(dados.referencia, LARGURA / 2, yInicio + linhas.length * alturaLinha + 64);

      ctx.strokeStyle = "rgba(255,255,255,0.2)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(120, 1125);
      ctx.lineTo(960, 1125);
      ctx.stroke();

      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.font = '600 26px "Outfit", system-ui, sans-serif';
      ctx.fillText("SETAD — Seminário Teológico · Belém/PA", LARGURA / 2, 1175);

      var hostSite = urls.site.replace(/^https?:\/\//, "");
      ctx.fillStyle = "#d9b44a";
      ctx.font = '700 28px "Outfit", system-ui, sans-serif';
      ctx.fillText(hostSite, LARGURA / 2, 1218);

      var badgeAltura = 54;
      var badgeLargura = 180;
      var gapBadges = 22;
      var larguraPar = badgeLargura * 2 + gapBadges;
      var bx = (LARGURA - larguraPar) / 2;
      var by = 1248;
      ctx.drawImage(badgePlay, bx, by, badgeLargura, badgeAltura);
      ctx.drawImage(badgeApple, bx + badgeLargura + gapBadges, by, badgeLargura, badgeAltura);

      return canvas;
    });
  }

  function canvasParaBlob(canvas) {
    return new Promise(function (resolve, reject) {
      canvas.toBlob(function (blob) {
        if (blob) resolve(blob);
        else reject(new Error("Não foi possível gerar a imagem"));
      }, "image/png", 1);
    });
  }

  var blobAtual = null;

  function atualizarLinksModal() {
    var urls = obterUrlsCompartilhar();
    var host = urls.site.replace(/^https?:\/\//, "");
    var pares = [
      ["appVersiculoShareSite", urls.site, host],
      ["appVersiculoSharePlay", urls.play, null],
      ["appVersiculoShareApple", urls.apple, null],
      ["appVersiculoShareHitSite", urls.site, null],
      ["appVersiculoShareHitPlay", urls.play, null],
      ["appVersiculoShareHitApple", urls.apple, null]
    ];
    pares.forEach(function (item) {
      var el = $(item[0]);
      if (!el) return;
      el.href = item[1];
      if (item[2]) el.textContent = item[2];
    });
  }

  function mostrarModal(dataUrl) {
    var modal = $("appVersiculoShareModal");
    var img = $("appVersiculoSharePreview");
    if (!modal || !img) return;
    img.src = dataUrl;
    img.alt = "Imagem para compartilhar o versículo do dia";
    atualizarLinksModal();
    modal.hidden = false;
    document.body.classList.add("app-versiculo-share-aberto");
  }

  function fecharModal() {
    var modal = $("appVersiculoShareModal");
    if (modal) modal.hidden = true;
    document.body.classList.remove("app-versiculo-share-aberto");
  }

  function textoCompartilhar(dados) {
    var urls = obterUrlsCompartilhar();
    return (
      dados.texto +
      " — " +
      dados.referencia +
      "\n\n" +
      urls.site +
      "\nApp: " +
      urls.play
    );
  }

  function compartilharArquivo(blob, titulo) {
    var arquivo = new File([blob], "setad-versiculo-do-dia.png", { type: "image/png" });
    if (navigator.share && navigator.canShare && navigator.canShare({ files: [arquivo] })) {
      return navigator.share({
        title: titulo,
        text: titulo,
        files: [arquivo]
      });
    }
    return Promise.reject(new Error("share_indisponivel"));
  }

  function baixarBlob(blob) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "setad-versiculo-do-dia.png";
    a.click();
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 4000);
  }

  function acaoWhatsapp(dados) {
    if (!blobAtual) return;
    compartilharArquivo(blobAtual, "Versículo do dia — SETAD")
      .catch(function () {
        baixarBlob(blobAtual);
        var url =
          "https://api.whatsapp.com/send?text=" + encodeURIComponent(textoCompartilhar(dados));
        window.open(url, "_blank", "noopener,noreferrer");
      });
  }

  function acaoInstagram() {
    if (!blobAtual) return;
    compartilharArquivo(blobAtual, "Versículo do dia — SETAD")
      .catch(function () {
        baixarBlob(blobAtual);
        window.alert(
          "Imagem salva. No Instagram, crie um post ou story e escolha a foto na galeria."
        );
      });
  }

  function acaoOutro(dados) {
    if (!blobAtual) return;
    compartilharArquivo(blobAtual, textoCompartilhar(dados)).catch(function () {
      baixarBlob(blobAtual);
    });
  }

  function prepararImagem() {
    var dados = obterVersiculoDaTela();
    if (!dados) {
      window.alert("Aguarde o versículo do dia carregar.");
      return Promise.reject();
    }
    return gerarCanvas(dados).then(function (canvas) {
      return canvasParaBlob(canvas).then(function (blob) {
        blobAtual = blob;
        var dataUrl = canvas.toDataURL("image/png");
        mostrarModal(dataUrl);
        return dados;
      });
    });
  }

  function iniciar() {
    var btn = $("appVersiculoCompartilhar");
    var modal = $("appVersiculoShareModal");
    if (!btn || !modal) return;

    btn.addEventListener("click", function () {
      btn.disabled = true;
      prepararImagem()
        .catch(function () {})
        .finally(function () {
          btn.disabled = false;
        });
    });

    modal.querySelectorAll("[data-versiculo-share-fechar]").forEach(function (el) {
      el.addEventListener("click", fecharModal);
    });

    var wpp = $("appVersiculoShareWpp");
    var ig = $("appVersiculoShareIg");
    var outro = $("appVersiculoShareOutro");
    if (wpp) {
      wpp.addEventListener("click", function () {
        var dados = obterVersiculoDaTela();
        if (dados) acaoWhatsapp(dados);
      });
    }
    if (ig) {
      ig.addEventListener("click", acaoInstagram);
    }
    if (outro) {
      outro.addEventListener("click", function () {
        var dados = obterVersiculoDaTela();
        if (dados) acaoOutro(dados);
      });
    }
  }

  window.SETADVersiculoCompartilhar = {
    gerarCanvas: function (texto, referencia) {
      return gerarCanvas({ texto: texto, referencia: referencia });
    },
    prepararImagem: prepararImagem
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar);
  } else {
    iniciar();
  }
})();