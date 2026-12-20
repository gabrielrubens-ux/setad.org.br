/* Mural da turma — dúvidas e comentários visíveis só para a turma e o professor. */

var STORAGE_TURMA_MURAL = "setad_turma_mural_mensagens";
var POLO_SETADE_MURAL = "setade-sede";

function idsTurmaVinculadaMatricula(matricula) {
  if (!matricula) return [];
  var ids = [];
  if (matricula.poloId === POLO_SETADE_MURAL && matricula.salaTurmaId) {
    ids.push("turma-setade-" + matricula.salaTurmaId);
  } else if (matricula.poloId) {
    ids.push("turma-polo-" + matricula.poloId);
  }
  return ids;
}

function podeUsarMuralTurma(sessao) {
  if (!sessao || !sessao.perfil) return false;
  var p = sessao.perfil;
  return p === "aluno" || p === "professor" || p === "autorizado";
}

function obterCacheMuralMensagens() {
  if (typeof setadGetCache === "function") {
    var lista = setadGetCache("turmaMuralMensagens");
    if (Array.isArray(lista)) return lista;
  }
  try {
    var raw = localStorage.getItem(STORAGE_TURMA_MURAL);
    if (!raw) return [];
    var parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (_e) {
    return [];
  }
}

function salvarCacheMuralMensagens(lista) {
  if (typeof setadApiAtivo === "function" && setadApiAtivo() && window.SETAD && SETAD.setCache) {
    SETAD.setCache("turmaMuralMensagens", lista);
  }
  try {
    localStorage.setItem(STORAGE_TURMA_MURAL, JSON.stringify(lista));
  } catch (_e) {}
}

function listarMensagensMuralTurma(turmaId) {
  if (!turmaId) return [];
  return obterCacheMuralMensagens()
    .filter(function (m) {
      return m && m.turmaId === turmaId;
    })
    .sort(function (a, b) {
      return String(a.criadoEm || "").localeCompare(String(b.criadoEm || ""));
    });
}

function alunoPodePostarNaTurma(sessao, turmaId) {
  if (!sessao || sessao.perfil !== "aluno" || !turmaId) return false;
  var matricula =
    typeof obterMatriculaPorEmail === "function"
      ? obterMatriculaPorEmail(sessao.email)
      : null;
  return idsTurmaVinculadaMatricula(matricula).indexOf(turmaId) >= 0;
}

function enviarMensagemMuralTurma(turmaId, texto, sessao) {
  texto = String(texto || "").trim();
  if (!turmaId || !texto || !sessao) {
    return Promise.resolve({ ok: false, erro: "Mensagem inválida." });
  }
  if (texto.length > 2000) {
    return Promise.resolve({ ok: false, erro: "A mensagem deve ter no máximo 2.000 caracteres." });
  }
  if (!podeUsarMuralTurma(sessao)) {
    return Promise.resolve({ ok: false, erro: "Sem permissão para publicar neste mural." });
  }
  if (sessao.perfil === "aluno" && !alunoPodePostarNaTurma(sessao, turmaId)) {
    return Promise.resolve({ ok: false, erro: "Você não está vinculado a esta turma." });
  }

  var item = {
    id: "mural-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8),
    turmaId: turmaId,
    autorEmail: (sessao.email || "").toLowerCase(),
    autorNome: sessao.nome || sessao.email || "Participante",
    autorPerfil: sessao.perfil,
    texto: texto,
    criadoEm: new Date().toISOString()
  };

  function gravarLocal() {
    var lista = obterCacheMuralMensagens();
    lista.push(item);
    salvarCacheMuralMensagens(lista);
    return { ok: true, item: item };
  }

  if (typeof setadApiAtivo === "function" && setadApiAtivo() && typeof SETADApi !== "undefined") {
    return SETADApi.post("/turmas/mural", item)
      .then(function (res) {
        if (res && res.ok) {
          var lista = obterCacheMuralMensagens();
          lista.push(res.item || item);
          salvarCacheMuralMensagens(lista);
          return res;
        }
        if (res && res.erro) return { ok: false, erro: res.erro };
        return gravarLocal();
      })
      .catch(function () {
        return gravarLocal();
      });
  }

  return Promise.resolve(gravarLocal());
}

function recarregarMuralTurmaRemoto(turmaId) {
  if (
    !turmaId ||
    typeof setadApiAtivo !== "function" ||
    !setadApiAtivo() ||
    typeof SETADApi === "undefined"
  ) {
    return Promise.resolve(false);
  }
  return SETADApi.get(
    "/turmas/mural?turmaId=" + encodeURIComponent(turmaId)
  ).then(function (res) {
    if (!res.ok || !Array.isArray(res.items)) return false;
    var lista = obterCacheMuralMensagens().filter(function (m) {
      return m.turmaId !== turmaId;
    });
    res.items.forEach(function (m) {
      lista.push(m);
    });
    salvarCacheMuralMensagens(lista);
    return true;
  }).catch(function () {
    return false;
  });
}

function formatarDataHoraMural(iso) {
  if (!iso) return "";
  if (typeof formatarData === "function") {
    return formatarData(iso);
  }
  try {
    return new Date(iso).toLocaleString("pt-BR");
  } catch (_e) {
    return iso;
  }
}

function rotuloAutorMural(msg) {
  if (!msg) return "";
  if (msg.autorPerfil === "professor" || msg.autorPerfil === "autorizado") {
    return "Professor";
  }
  if (msg.autorPerfil === "aluno") {
    return msg.autorNome || "Aluno";
  }
  return msg.autorNome || "Participante";
}

function renderizarMuralTurma(container, turmaId, sessao) {
  if (!container || !turmaId) return;
  if (!podeUsarMuralTurma(sessao)) {
    container.innerHTML = "";
    container.hidden = true;
    return;
  }

  container.hidden = false;
  var esc =
    typeof escaparHtml === "function" ? escaparHtml : function (s) { return s; };

  function pintar() {
    var mensagens = listarMensagensMuralTurma(turmaId);
    var listaHtml =
      mensagens.length === 0
        ? '<p class="turma-mural__vazio">Nenhuma mensagem ainda. Envie a primeira dúvida ou comentário para a turma e o professor.</p>'
        : '<ul class="turma-mural__lista">' +
          mensagens
            .map(function (msg) {
              return (
                '<li class="turma-mural__item turma-mural__item--' +
                esc(msg.autorPerfil || "aluno") +
                '">' +
                '<p class="turma-mural__meta"><strong>' +
                esc(rotuloAutorMural(msg)) +
                "</strong> · " +
                esc(formatarDataHoraMural(msg.criadoEm)) +
                "</p>" +
                '<p class="turma-mural__texto">' +
                esc(msg.texto) +
                "</p></li>"
              );
            })
            .join("") +
          "</ul>";

    container.innerHTML =
      '<section class="turma-mural" aria-labelledby="turmaMuralTitulo">' +
      '<h3 class="turma-mural__titulo" id="turmaMuralTitulo">Mural da turma</h3>' +
      '<p class="section__text turma-mural__dica">Comentários, dúvidas e perguntas visíveis apenas para os alunos desta turma e o professor.</p>' +
      listaHtml +
      '<form class="turma-mural__form" id="formTurmaMural">' +
      '<label class="turma-mural__label" for="turmaMuralTexto">Sua mensagem</label>' +
      '<textarea id="turmaMuralTexto" class="turma-mural__textarea" rows="3" maxlength="2000" placeholder="Escreva sua dúvida ou comentário…" required></textarea>' +
      '<p class="turma-mural__status" id="turmaMuralStatus" role="status" aria-live="polite"></p>' +
      '<button type="submit" class="btn btn--primary btn--sm">Enviar</button>' +
      "</form></section>";

    var form = document.getElementById("formTurmaMural");
    if (form) {
      form.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var campo = document.getElementById("turmaMuralTexto");
        var status = document.getElementById("turmaMuralStatus");
        var texto = campo ? campo.value : "";
        enviarMensagemMuralTurma(turmaId, texto, sessao).then(function (res) {
          if (!status) return;
          if (res.ok) {
            status.textContent = "Mensagem enviada.";
            status.className = "turma-mural__status turma-mural__status--ok";
            if (campo) campo.value = "";
            pintar();
          } else {
            status.textContent = res.erro || "Não foi possível enviar.";
            status.className = "turma-mural__status turma-mural__status--erro";
          }
        });
      });
    }
  }

  pintar();
  recarregarMuralTurmaRemoto(turmaId).then(function () {
    pintar();
  });
}