/*
 * Offline support and the Install app button.
 *
 * - Registers the service worker (sw.js), so the site opens with no internet.
 * - Shows the "Install app" button only when the browser offers an install.
 * - Shows a small note when the browser goes offline.
 *
 * This file is safe when a feature is missing. Nothing breaks.
 */
(function () {
  "use strict";

  /* ---------- offline note ---------- */

  function setupOfflineNote() {
    if (!("onLine" in navigator)) return;
    var note = document.createElement("div");
    note.className = "offline-note";
    note.setAttribute("role", "status");
    note.textContent = "You are offline. Lessons and the editor still work. Log in needs internet.";
    note.hidden = navigator.onLine;
    document.body.appendChild(note);

    window.addEventListener("online", function () { note.hidden = true; });
    window.addEventListener("offline", function () { note.hidden = false; });
  }

  /* ---------- install button ---------- */

  function setupInstall() {
    var button = document.getElementById("install");
    if (!button) return;

    var promptEvent = null;

    function hide() {
      button.hidden = true;
    }

    function standalone() {
      return (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
        window.navigator.standalone === true;
    }

    if (standalone()) {
      hide();
    }

    window.addEventListener("beforeinstallprompt", function (event) {
      event.preventDefault();
      promptEvent = event;
      if (!standalone()) button.hidden = false;
    });

    window.addEventListener("appinstalled", function () {
      promptEvent = null;
      hide();
    });

    button.addEventListener("click", function () {
      if (!promptEvent) return;
      promptEvent.prompt();
      promptEvent.userChoice.then(function () {
        promptEvent = null;
        hide();
      });
    });
  }

  /* ---------- service worker ---------- */

  function registerWorker() {
    if (!("serviceWorker" in navigator)) return;
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js", { scope: "./" }).catch(function () {});
    });
  }

  function start() {
    setupOfflineNote();
    setupInstall();
    registerWorker();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
