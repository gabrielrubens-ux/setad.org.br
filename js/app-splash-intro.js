/**
 * Abertura animada com logo SETAD — apenas app nativo (Capacitor).
 */
(function () {
  "use strict";

  var SPLASH_MIN_MS_PADRAO = 4200;
  var SPLASH_MIN_MS_LEVE = 3600;
  var SPLASH_VERSION_KEY = "setad_app_splash_version";
  var LOGO_SRC = "/assets/images/logo-setad-transparent.png";
  var VIDEO_SRC = "/assets/videos/setad-splash-intro.mp4";
  var AUDIO_SRC = "/assets/audio/setad-splash-stinger.mp3";

  function isNative() {
    return !!(window.Capacitor &&
      window.Capacitor.isNativePlatform &&
      window.Capacitor.isNativePlatform());
  }

  function isLite() {
    return document.documentElement.classList.contains("setad-native-lite");
  }

  function splashMinMs() {
    return isLite() ? SPLASH_MIN_MS_LEVE : SPLASH_MIN_MS_PADRAO;
  }

  function getNativeVersion() {
    var cfg = window.SETAD_CONFIG || {};
    return cfg.NATIVE_APP_VERSION || "1.0.0";
  }

  function hideNativeSplash() {
    try {
      var SplashScreen = window.Capacitor &&
        window.Capacitor.Plugins &&
        window.Capacitor.Plugins.SplashScreen;
      if (SplashScreen && SplashScreen.hide) {
        SplashScreen.hide();
      }
    } catch (_e) {}
  }

  function markSplashSeen() {
    try {
      localStorage.setItem(SPLASH_VERSION_KEY, getNativeVersion());
    } catch (_e) {}
  }

  function splashAlreadySeenForVersion() {
    try {
      return localStorage.getItem(SPLASH_VERSION_KEY) === getNativeVersion();
    } catch (_e) {
      return false;
    }
  }

  function buildSplashRoot(onFinish) {
    var root = document.createElement("div");
    root.id = "setad-app-splash";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-label", "Abertura do app SETAD");
    root.innerHTML =
      '<button type="button" class="setad-app-splash__pular" id="setadAppSplashPular">Pular</button>' +
      '<div class="setad-app-splash__aurora" aria-hidden="true"></div>' +
      '<div class="setad-app-splash__grain" aria-hidden="true"></div>' +
      '<video class="setad-app-splash__video" muted playsinline preload="auto" aria-hidden="true"></video>' +
      '<div class="setad-app-splash__logo-stage">' +
      '  <span class="setad-app-splash__ring" aria-hidden="true"></span>' +
      '  <span class="setad-app-splash__ring setad-app-splash__ring--2" aria-hidden="true"></span>' +
      '  <span class="setad-app-splash__ring setad-app-splash__ring--3" aria-hidden="true"></span>' +
      '  <div class="setad-app-splash__logo-wrap">' +
      '    <img class="setad-app-splash__logo" alt="" decoding="async" src="' + LOGO_SRC + '">' +
      "  </div>" +
      "</div>" +
      '<p class="setad-app-splash__titulo">SETAD</p>' +
      '<p class="setad-app-splash__subtitulo">Seminário Teológico da Assembleia de Deus em Belém</p>' +
      '<div class="setad-app-splash__barra" aria-hidden="true"><span></span></div>' +
      '<audio class="setad-app-splash__audio" preload="auto" playsinline></audio>';

    var skipBtn = root.querySelector("#setadAppSplashPular");
    if (skipBtn) {
      skipBtn.addEventListener("click", function () {
        onFinish(true);
      });
    }

    return root;
  }

  function pararTrilha(root) {
    var audio = root && root.querySelector(".setad-app-splash__audio");
    if (!audio) return;
    try {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    } catch (_e) {}
  }

  function finishSplash(root, startedAt, immediate) {
    if (root.dataset.setadSplashDone === "1") return;
    root.dataset.setadSplashDone = "1";

    var elapsed = Date.now() - startedAt;
    var wait = immediate ? 0 : Math.max(0, splashMinMs() - elapsed);

    window.setTimeout(function () {
      pararTrilha(root);
      root.classList.add("setad-app-splash--saindo");
      document.documentElement.classList.remove("setad-splash-pending");

      window.setTimeout(function () {
        if (root.parentNode) {
          root.parentNode.removeChild(root);
        }
        markSplashSeen();
        hideNativeSplash();
      }, 680);
    }, wait);
  }

  function prefereMenosMovimento() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function tryPlayAmbientVideo(videoEl) {
    if (!videoEl || isLite()) {
      if (videoEl) videoEl.style.display = "none";
      return;
    }

    videoEl.addEventListener("error", function () {
      videoEl.style.display = "none";
    }, { once: true });

    videoEl.src = VIDEO_SRC;
    var playPromise = videoEl.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(function () {
        videoEl.style.display = "none";
      });
    }
  }

  function tryPlaySplashAudio(audioEl) {
    if (!audioEl || prefereMenosMovimento()) return;

    audioEl.volume = 0.32;
    audioEl.src = AUDIO_SRC;
    var playPromise = audioEl.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(function () {});
    }
  }

  function init() {
    if (!isNative()) return;

    if (splashAlreadySeenForVersion()) {
      hideNativeSplash();
      return;
    }

    document.documentElement.classList.add("setad-splash-pending");

    var startedAt = Date.now();
    var root = buildSplashRoot(function (immediate) {
      finishSplash(root, startedAt, immediate);
    });
    document.body.insertBefore(root, document.body.firstChild);

    requestAnimationFrame(function () {
      requestAnimationFrame(hideNativeSplash);
    });

    tryPlayAmbientVideo(root.querySelector(".setad-app-splash__video"));
    tryPlaySplashAudio(root.querySelector(".setad-app-splash__audio"));
    finishSplash(root, startedAt, false);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();