/**
 * Bíblia do app SETAD (app.html) — Bíblia Livre via bible-api.com (CC BY 3.0 BR).
 * Rotas: #biblia · #biblia/LIVRO · #biblia/LIVRO/CAPITULO[/VERSICULO]
 */
(function () {
  "use strict";

  var API = "https://bible-api.com/data/blivre/";
  var CHAVE_PROGRESSO = "setad_biblia_progresso";
  var CHAVE_FONTE = "setad_biblia_fonte";
  var CHAVE_TESTAMENTO = "setad_biblia_testamento";
  var PREFIXO_CACHE = "setad_biblia_cap_";
  var CHAVE_INDICE_CACHE = "setad_biblia_cache_indice";
  var MAX_CAPITULOS_CACHE = 60;

  /* [código USFM, nome, capítulos, apelidos para a busca] */
  var LIVROS = [
    ["GEN", "Gênesis", 50, "gn gen"], ["EXO", "Êxodo", 40, "ex exo"], ["LEV", "Levítico", 27, "lv lev"],
    ["NUM", "Números", 36, "nm num"], ["DEU", "Deuteronômio", 34, "dt deut"], ["JOS", "Josué", 24, "js jos"],
    ["JDG", "Juízes", 21, "jz jui"], ["RUT", "Rute", 4, "rt"], ["1SA", "1 Samuel", 31, "1sm 1sam"],
    ["2SA", "2 Samuel", 24, "2sm 2sam"], ["1KI", "1 Reis", 22, "1rs"], ["2KI", "2 Reis", 25, "2rs"],
    ["1CH", "1 Crônicas", 29, "1cr"], ["2CH", "2 Crônicas", 36, "2cr"], ["EZR", "Esdras", 10, "ed esd"],
    ["NEH", "Neemias", 13, "ne"], ["EST", "Ester", 10, "et"], ["JOB", "Jó", 42, "job"],
    ["PSA", "Salmos", 150, "sl salmo"], ["PRO", "Provérbios", 31, "pv prov"], ["ECC", "Eclesiastes", 12, "ec ecl"],
    ["SNG", "Cânticos", 8, "ct cantares"], ["ISA", "Isaías", 66, "is"], ["JER", "Jeremias", 52, "jr jer"],
    ["LAM", "Lamentações", 5, "lm lam"], ["EZK", "Ezequiel", 48, "ez"], ["DAN", "Daniel", 12, "dn"],
    ["HOS", "Oséias", 14, "os oseias"], ["JOL", "Joel", 3, "jl"], ["AMO", "Amós", 9, "am"],
    ["OBA", "Obadias", 1, "ob"], ["JON", "Jonas", 4, "jn"], ["MIC", "Miquéias", 7, "mq miqueias"],
    ["NAM", "Naum", 3, "na"], ["HAB", "Habacuque", 3, "hc"], ["ZEP", "Sofonias", 3, "sf"],
    ["HAG", "Ageu", 2, "ag"], ["ZEC", "Zacarias", 14, "zc"], ["MAL", "Malaquias", 4, "ml"],
    ["MAT", "Mateus", 28, "mt"], ["MRK", "Marcos", 16, "mc"], ["LUK", "Lucas", 24, "lc"],
    ["JHN", "João", 21, "jo"], ["ACT", "Atos", 28, "at"], ["ROM", "Romanos", 16, "rm"],
    ["1CO", "1 Coríntios", 16, "1co"], ["2CO", "2 Coríntios", 13, "2co"], ["GAL", "Gálatas", 6, "gl"],
    ["EPH", "Efésios", 6, "ef"], ["PHP", "Filipenses", 4, "fp"], ["COL", "Colossenses", 4, "cl"],
    ["1TH", "1 Tessalonicenses", 5, "1ts"], ["2TH", "2 Tessalonicenses", 3, "2ts"], ["1TI", "1 Timóteo", 6, "1tm"],
    ["2TI", "2 Timóteo", 4, "2tm"], ["TIT", "Tito", 3, "tt"], ["PHM", "Filemom", 1, "fm"],
    ["HEB", "Hebreus", 13, "hb"], ["JAS", "Tiago", 5, "tg"], ["1PE", "1 Pedro", 5, "1pe"],
    ["2PE", "2 Pedro", 3, "2pe"], ["1JN", "1 João", 5, "1jo"], ["2JN", "2 João", 1, "2jo"],
    ["3JN", "3 João", 1, "3jo"], ["JUD", "Judas", 1, "jd"], ["REV", "Apocalipse", 22, "ap apoc"]
  ].map(function (l, i) {
    return { id: l[0], nome: l[1], caps: l[2], apelidos: l[3].split(" "), indice: i, novo: i >= 39 };
  });

  var porId = {};
  LIVROS.forEach(function (l) {
    porId[l.id] = l;
  });

  var estado = {
    container: null,
    salvarScroll: null
  };

  /* ---------- utilidades ---------- */
  function lerJson(chave, padrao) {
    try {
      var v = localStorage.getItem(chave);
      return v ? JSON.parse(v) : padrao;
    } catch (_e) {
      return padrao;
    }
  }

  function gravarJson(chave, valor) {
    try {
      localStorage.setItem(chave, JSON.stringify(valor));
    } catch (_e) {}
  }

  function esc(t) {
    return String(t == null ? "" : t)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function normalizar(t) {
    return String(t || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/\s+/g, "");
  }

  function irPara(hash, substituir) {
    if (substituir) {
      location.replace(hash);
    } else {
      location.hash = hash;
    }
  }

  function voltarOu(hashPai) {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      irPara(hashPai, true);
    }
  }

  var ICONE_VOLTAR =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.4 5.4 14 4l-8 8 8 8 1.4-1.4L8.8 12l6.6-6.6Z"/></svg>';
  var ICONE_BUSCA =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 3a7 7 0 0 1 5.6 11.2l5.1 5.1-1.4 1.4-5.1-5.1A7 7 0 1 1 10 3Zm0 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z"/></svg>';

  /* ---------- cache de capítulos ---------- */
  function cacheLer(id, cap) {
    return lerJson(PREFIXO_CACHE + id + "_" + cap, null);
  }

  function cacheGravar(id, cap, versos) {
    var chave = PREFIXO_CACHE + id + "_" + cap;
    var indice = lerJson(CHAVE_INDICE_CACHE, []).filter(function (k) {
      return k !== chave;
    });
    indice.push(chave);
    while (indice.length > MAX_CAPITULOS_CACHE) {
      try {
        localStorage.removeItem(indice.shift());
      } catch (_e) {}
    }
    gravarJson(chave, versos);
    gravarJson(CHAVE_INDICE_CACHE, indice);
  }

  function buscarCapitulo(id, cap) {
    var emCache = cacheLer(id, cap);
    if (emCache && emCache.length) return Promise.resolve(emCache);

    return fetch(API + encodeURIComponent(id) + "/" + encodeURIComponent(cap))
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then(function (data) {
        var versos = (data.verses || []).map(function (v) {
          return { v: v.verse, t: String(v.text || "").replace(/\s+/g, " ").trim() };
        });
        if (!versos.length) throw new Error("Capítulo vazio");
        cacheGravar(id, cap, versos);
        return versos;
      });
  }

  /* ---------- busca por referência ---------- */
  function encontrarLivro(textoLivro) {
    var alvo = normalizar(textoLivro);
    if (!alvo) return null;

    var exato = LIVROS.find(function (l) {
      return normalizar(l.nome) === alvo || l.apelidos.indexOf(alvo) !== -1;
    });
    if (exato) return exato;

    var parciais = LIVROS.filter(function (l) {
      return normalizar(l.nome).indexOf(alvo) === 0;
    });
    return parciais.length === 1 ? parciais[0] : parciais[0] || null;
  }

  function interpretarReferencia(texto) {
    var m = String(texto || "").trim().match(/^(.+?)\s*(\d+)(?:\s*[:.,]\s*(\d+))?$/);
    if (!m) return null;
    var livro = encontrarLivro(m[1]);
    if (!livro) return null;
    var cap = Math.min(Math.max(parseInt(m[2], 10), 1), livro.caps);
    var vers = m[3] ? parseInt(m[3], 10) : null;
    return { livro: livro, cap: cap, vers: vers };
  }

  /* ---------- telas ---------- */
  function telaInicial(container) {
    var progresso = lerJson(CHAVE_PROGRESSO, null);
    var livroProg = progresso && porId[progresso.id];
    var testamento = localStorage.getItem(CHAVE_TESTAMENTO) === "novo" ? "novo" : "antigo";

    var continuar = livroProg
      ? '<button type="button" class="bib-continuar" data-continuar>' +
        '<span class="app-card__rotulo">Continuar lendo</span>' +
        '<span class="bib-continuar__titulo">' + esc(livroProg.nome + " " + progresso.cap) + "</span>" +
        '<span class="bib-continuar__meta">Você parou no versículo ' + esc(progresso.vers || 1) + "</span>" +
        "</button>"
      : '<button type="button" class="bib-continuar" data-comecar>' +
        '<span class="app-card__rotulo">Comece a ler</span>' +
        '<span class="bib-continuar__titulo">João 1</span>' +
        '<span class="bib-continuar__meta">Toque para abrir o Evangelho de João</span>' +
        "</button>";

    container.innerHTML =
      '<h1 class="app-view__titulo">Bíblia</h1>' +
      continuar +
      '<form class="bib-busca" data-busca role="search">' +
      ICONE_BUSCA +
      '<input type="search" enterkeyhint="search" autocomplete="off" placeholder="Pesquisar: João 3:16 ou nome do livro" aria-label="Pesquisar referência ou livro">' +
      "</form>" +
      '<p class="bib-aviso" data-busca-aviso hidden></p>' +
      '<div class="bib-segmento" role="group" aria-label="Testamento">' +
      '<button type="button" data-testamento="antigo" aria-pressed="' + (testamento === "antigo") + '">Antigo Testamento</button>' +
      '<button type="button" data-testamento="novo" aria-pressed="' + (testamento === "novo") + '">Novo Testamento</button>' +
      "</div>" +
      '<div class="bib-livros" data-livros></div>' +
      '<p class="bib-creditos">Texto bíblico: Bíblia Livre — licença CC BY 3.0 BR.</p>';

    var listaEl = container.querySelector("[data-livros]");
    var input = container.querySelector("[data-busca] input");
    var aviso = container.querySelector("[data-busca-aviso]");

    function desenharLista() {
      var filtro = normalizar(input.value);
      var ref = interpretarReferencia(input.value);
      var livros = LIVROS.filter(function (l) {
        if (filtro && !ref) {
          return normalizar(l.nome).indexOf(filtro) !== -1 || l.apelidos.indexOf(filtro) !== -1;
        }
        return testamento === "novo" ? l.novo : !l.novo;
      });

      listaEl.innerHTML = livros
        .map(function (l) {
          return (
            '<button type="button" class="bib-livro" data-livro="' + l.id + '">' +
            "<strong>" + esc(l.nome) + "</strong>" +
            "<span>" + l.caps + (l.caps === 1 ? " capítulo" : " capítulos") + "</span>" +
            "</button>"
          );
        })
        .join("");
    }

    container.querySelectorAll("[data-testamento]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        testamento = btn.getAttribute("data-testamento");
        localStorage.setItem(CHAVE_TESTAMENTO, testamento);
        container.querySelectorAll("[data-testamento]").forEach(function (b) {
          b.setAttribute("aria-pressed", String(b === btn));
        });
        input.value = "";
        aviso.hidden = true;
        desenharLista();
      });
    });

    input.addEventListener("input", function () {
      aviso.hidden = true;
      desenharLista();
    });

    container.querySelector("[data-busca]").addEventListener("submit", function (ev) {
      ev.preventDefault();
      var ref = interpretarReferencia(input.value);
      if (ref) {
        input.blur();
        irPara("#biblia/" + ref.livro.id + "/" + ref.cap + (ref.vers ? "/" + ref.vers : ""));
        return;
      }
      var unico = listaEl.querySelectorAll("[data-livro]");
      if (unico.length === 1) {
        irPara("#biblia/" + unico[0].getAttribute("data-livro"));
        return;
      }
      aviso.textContent = "Digite uma referência como “João 3:16” ou parte do nome de um livro.";
      aviso.hidden = false;
    });

    listaEl.addEventListener("click", function (ev) {
      var btn = ev.target.closest("[data-livro]");
      if (btn) irPara("#biblia/" + btn.getAttribute("data-livro"));
    });

    var btnContinuar = container.querySelector("[data-continuar]");
    if (btnContinuar) {
      btnContinuar.addEventListener("click", function () {
        irPara("#biblia/" + progresso.id + "/" + progresso.cap + "/" + (progresso.vers || 1));
      });
    }
    var btnComecar = container.querySelector("[data-comecar]");
    if (btnComecar) {
      btnComecar.addEventListener("click", function () {
        irPara("#biblia/JHN/1");
      });
    }

    desenharLista();
  }

  function telaCapitulos(container, livro) {
    var progresso = lerJson(CHAVE_PROGRESSO, null);
    var capAtual = progresso && progresso.id === livro.id ? progresso.cap : null;
    var botoes = "";
    for (var c = 1; c <= livro.caps; c++) {
      botoes +=
        '<button type="button" data-cap="' + c + '"' +
        (c === capAtual ? ' class="bib-capitulos--atual"' : "") +
        ' aria-label="Capítulo ' + c + '">' + c + "</button>";
    }

    container.innerHTML =
      '<div class="bib-cabecalho">' +
      '<button type="button" class="bib-icone-btn" data-voltar aria-label="Voltar">' + ICONE_VOLTAR + "</button>" +
      "<h1>" + esc(livro.nome) + "</h1>" +
      "</div>" +
      '<p class="app-view__texto" style="margin:0">Escolha o capítulo</p>' +
      '<div class="bib-capitulos">' + botoes + "</div>";

    container.querySelector("[data-voltar]").addEventListener("click", function () {
      voltarOu("#biblia");
    });
    container.querySelector(".bib-capitulos").addEventListener("click", function (ev) {
      var btn = ev.target.closest("[data-cap]");
      if (btn) irPara("#biblia/" + livro.id + "/" + btn.getAttribute("data-cap"));
    });
  }

  function vizinho(livro, cap, passo) {
    var novoCap = cap + passo;
    if (novoCap >= 1 && novoCap <= livro.caps) return { livro: livro, cap: novoCap };
    var outro = LIVROS[livro.indice + passo];
    if (!outro) return null;
    return { livro: outro, cap: passo > 0 ? 1 : outro.caps };
  }

  function aplicarFonte(container) {
    var tamanho = parseFloat(localStorage.getItem(CHAVE_FONTE)) || 1.1;
    container.style.setProperty("--bib-fonte", tamanho + "rem");
  }

  function mudarFonte(container, delta) {
    var atual = parseFloat(localStorage.getItem(CHAVE_FONTE)) || 1.1;
    var novo = Math.min(1.6, Math.max(0.9, Math.round((atual + delta) * 100) / 100));
    localStorage.setItem(CHAVE_FONTE, String(novo));
    aplicarFonte(container);
  }

  function telaLeitura(container, livro, cap, versoAlvo) {
    var anterior = vizinho(livro, cap, -1);
    var proximo = vizinho(livro, cap, 1);

    container.innerHTML =
      '<div class="bib-cabecalho">' +
      '<button type="button" class="bib-icone-btn" data-voltar aria-label="Voltar">' + ICONE_VOLTAR + "</button>" +
      '<h1><button type="button" class="bib-icone-btn" data-capitulos style="padding:0;font-size:inherit">' +
      esc(livro.nome + " " + cap) + "</button></h1>" +
      '<button type="button" class="bib-icone-btn" data-fonte="-1" aria-label="Diminuir letra">A−</button>' +
      '<button type="button" class="bib-icone-btn" data-fonte="1" aria-label="Aumentar letra" style="font-size:1.1rem">A+</button>' +
      "</div>" +
      '<div class="bib-texto" data-texto><p class="bib-status">Carregando…</p></div>' +
      '<div class="bib-navegacao">' +
      (anterior
        ? '<button type="button" class="app-botao app-botao--secundario" data-ir="' + anterior.livro.id + "/" + anterior.cap + '">‹ ' + esc(anterior.livro.nome + " " + anterior.cap) + "</button>"
        : "") +
      (proximo
        ? '<button type="button" class="app-botao" data-ir="' + proximo.livro.id + "/" + proximo.cap + '">' + esc(proximo.livro.nome + " " + proximo.cap) + " ›</button>"
        : "") +
      "</div>" +
      '<p class="bib-creditos">Bíblia Livre — CC BY 3.0 BR</p>';

    aplicarFonte(container);

    container.querySelector("[data-voltar]").addEventListener("click", function () {
      voltarOu("#biblia");
    });
    container.querySelector("[data-capitulos]").addEventListener("click", function () {
      irPara("#biblia/" + livro.id);
    });
    container.querySelectorAll("[data-fonte]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        mudarFonte(container, Number(btn.getAttribute("data-fonte")) * 0.1);
      });
    });
    container.querySelectorAll("[data-ir]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        irPara("#biblia/" + btn.getAttribute("data-ir"), true);
      });
    });

    var textoEl = container.querySelector("[data-texto]");
    gravarJson(CHAVE_PROGRESSO, { id: livro.id, cap: cap, vers: versoAlvo || 1 });

    buscarCapitulo(livro.id, cap)
      .then(function (versos) {
        if (location.hash.indexOf("#biblia/" + livro.id + "/" + cap) !== 0) return;

        textoEl.innerHTML = versos
          .map(function (v) {
            return (
              '<p id="v' + v.v + '" data-v="' + v.v + '"' +
              (v.v === versoAlvo ? ' class="bib-destaque"' : "") +
              "><sup>" + v.v + "</sup>" + esc(v.t) + "</p>"
            );
          })
          .join("");

        if (versoAlvo) {
          var alvo = textoEl.querySelector("#v" + versoAlvo);
          if (alvo) alvo.scrollIntoView({ block: "start" });
        }
        acompanharLeitura(livro, cap, textoEl);
      })
      .catch(function () {
        textoEl.innerHTML =
          '<p class="bib-status">Não foi possível carregar o capítulo. Verifique sua conexão com a internet.</p>' +
          '<button type="button" class="app-botao" data-tentar>Tentar novamente</button>';
        textoEl.querySelector("[data-tentar]").addEventListener("click", function () {
          telaLeitura(container, livro, cap, versoAlvo);
        });
      });
  }

  function acompanharLeitura(livro, cap, textoEl) {
    var agendado = false;

    function registrar() {
      agendado = false;
      var limite = 140;
      var paragrafos = textoEl.querySelectorAll("p[data-v]");
      var atual = 1;
      for (var i = 0; i < paragrafos.length; i++) {
        if (paragrafos[i].getBoundingClientRect().bottom > limite) {
          atual = Number(paragrafos[i].getAttribute("data-v"));
          break;
        }
      }
      gravarJson(CHAVE_PROGRESSO, { id: livro.id, cap: cap, vers: atual });
    }

    estado.salvarScroll = function () {
      if (agendado) return;
      agendado = true;
      window.setTimeout(registrar, 400);
    };
    window.addEventListener("scroll", estado.salvarScroll, { passive: true });
  }

  function limparLeitura() {
    if (estado.salvarScroll) {
      window.removeEventListener("scroll", estado.salvarScroll);
      estado.salvarScroll = null;
    }
  }

  /* ---------- API pública ---------- */
  function render(container, partes) {
    limparLeitura();
    estado.container = container;

    var livro = partes[0] && porId[String(partes[0]).toUpperCase()];
    if (!livro) {
      telaInicial(container);
      return;
    }

    var cap = parseInt(partes[1], 10);
    if (!cap || cap < 1 || cap > livro.caps) {
      telaCapitulos(container, livro);
      window.scrollTo(0, 0);
      return;
    }

    var vers = parseInt(partes[2], 10) || null;
    window.scrollTo(0, 0);
    telaLeitura(container, livro, cap, vers);
  }

  function obterVersiculo(id, cap, vers) {
    return buscarCapitulo(id, cap).then(function (versos) {
      var v = versos.find(function (x) {
        return x.v === vers;
      });
      if (!v) throw new Error("Versículo não encontrado");
      return { texto: v.t, referencia: porId[id].nome + " " + cap + ":" + vers };
    });
  }

  window.SETADAppBiblia = {
    render: render,
    sair: limparLeitura,
    obterVersiculo: obterVersiculo
  };
})();
