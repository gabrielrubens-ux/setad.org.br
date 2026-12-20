/**
 * Cliente HTTP da API SETAD — web, PWA e Capacitor.
 */
(function () {
  "use strict";

  function resolveApiBase() {
    if (window.SETADNative && typeof SETADNative.getApiBase === "function") {
      var nativeBase = SETADNative.getApiBase();
      if (nativeBase) {
        return nativeBase.replace(/\/$/, "");
      }
    }
    return "/api";
  }

  function buildUrl(path) {
    var base = resolveApiBase();
    if (base.startsWith("http")) {
      return base + path;
    }
    return base + path;
  }

  function request(method, path, body) {
    var options = {
      method: method,
      credentials: "include",
      headers: {}
    };

    if (window.SETADNative && SETADNative.getToken()) {
      options.headers.Authorization = "Bearer " + SETADNative.getToken();
    }

    if (body !== undefined) {
      options.headers["Content-Type"] = "application/json";
      options.body = JSON.stringify(body);
    }

    return fetch(buildUrl(path), options).then(function (response) {
      return response.json().catch(function () {
        return { ok: false, erro: "Resposta inválida do servidor." };
      }).then(function (data) {
        if (!response.ok && data && !data.erro) {
          data.erro = "Erro " + response.status;
        }
        data._status = response.status;
        return data;
      });
    });
  }

  window.SETADApi = {
    getBase: resolveApiBase,
    get: function (path) { return request("GET", path); },
    post: function (path, body) { return request("POST", path, body); },
    patch: function (path, body) { return request("PATCH", path, body); },
    put: function (path, body) { return request("PUT", path, body); },
    delete: function (path) { return request("DELETE", path); },
    health: function () { return request("GET", "/health"); },
    login: function (email, senha, opcoes) {
      var body = { email: email, senha: senha };
      if (opcoes && opcoes.areaLogin) {
        body.areaLogin = opcoes.areaLogin;
      }
      return request("POST", "/auth/login", body);
    },
    excluirContaAluno: function (email, senha, confirmar) {
      return request("POST", "/auth/aluno/excluir-conta", {
        email: email,
        senha: senha,
        confirmar: confirmar === true
      });
    },
    logout: function () {
      if (window.SETADNative) SETADNative.setToken(null);
      return request("POST", "/auth/logout");
    },
    me: function () { return request("GET", "/auth/me"); },
    snapshot: function () { return request("GET", "/snapshot"); },
    checkEmailMatricula: function (email) {
      return request("GET", "/public/matriculas/check-email?email=" + encodeURIComponent(email));
    },
    obterMatriculaPublica: function (matriculaId, email) {
      return request(
        "GET",
        "/public/matriculas/" + encodeURIComponent(matriculaId) +
        "?email=" + encodeURIComponent(email)
      );
    },
    criarMatriculaPublica: function (dados) {
      return request("POST", "/public/matriculas", dados);
    },
    registerAluno: function (email, senha) {
      return request("POST", "/auth/aluno/register", { email: email, senha: senha });
    },
    verifyAluno: function (email, codigo) {
      return request("POST", "/auth/aluno/verify", { email: email, codigo: codigo });
    },
    resendCodeAluno: function (email) {
      return request("POST", "/auth/aluno/resend-code", { email: email });
    },
    verificacaoPendente: function (email) {
      return request("GET", "/auth/aluno/verificacao-pendente?email=" + encodeURIComponent(email));
    },
    iniciarAtivacaoInstitucional: function (email) {
      return request("POST", "/auth/staff/ativacao/iniciar", { email: email });
    },
    definirSenhaInstitucional: function (email, senha, confirmarSenha) {
      return request("POST", "/auth/staff/ativacao/senha", {
        email: email,
        senha: senha,
        confirmarSenha: confirmarSenha
      });
    },
    verificarAtivacaoInstitucional: function (email, codigo) {
      return request("POST", "/auth/staff/ativacao/verificar", { email: email, codigo: codigo });
    },
    reenviarCodigoInstitucional: function (email) {
      return request("POST", "/auth/staff/ativacao/reenviar-codigo", { email: email });
    },
    iniciarRecuperacaoSenhaInstitucional: function (email) {
      return request("POST", "/auth/staff/recuperar-senha/iniciar", { email: email });
    },
    definirSenhaRecuperacaoInstitucional: function (email, senha, confirmarSenha) {
      return request("POST", "/auth/staff/recuperar-senha/senha", {
        email: email,
        senha: senha,
        confirmarSenha: confirmarSenha
      });
    },
    verificarRecuperacaoSenhaInstitucional: function (email, codigo) {
      return request("POST", "/auth/staff/recuperar-senha/verificar", { email: email, codigo: codigo });
    },
    reenviarCodigoRecuperacaoInstitucional: function (email) {
      return request("POST", "/auth/staff/recuperar-senha/reenviar-codigo", { email: email });
    },
    syncCollection: function (nome, items) {
      return request("PUT", "/" + nome, items);
    },
    restaurarMergeMatriculas: function (items) {
      return request("POST", "/matriculas/restaurar-merge", { items: items });
    },
    restaurarMergePagamentos: function (items) {
      return request("POST", "/pagamentos/restaurar-merge", { items: items });
    },
    restaurarMergeNotasAcademicas: function (items) {
      return request("POST", "/notas-academicas/restaurar-merge", { items: items });
    },
    salvarFotoAluno: function (email, dataUrl) {
      return request("PUT", "/fotos/alunos/" + encodeURIComponent(email), { dataUrl: dataUrl });
    },
    salvarFotoStaff: function (email, dataUrl) {
      return request("PUT", "/fotos/staff/" + encodeURIComponent(email), { dataUrl: dataUrl });
    },
    salvarToken: function (token) {
      if (window.SETADNative && typeof SETADNative.setToken === "function") {
        SETADNative.setToken(token || null);
      }
    }
  };
})();
