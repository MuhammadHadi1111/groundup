/*
 * Landing page: if the visitor is already logged in,
 * change the main button to "Open your home".
 */
(function () {
  "use strict";

  function onReady() {
    var cta = document.getElementById("cta");
    if (!cta || !window.GroundUp) return;

    GroundUp.refresh().then(function (user) {
      if (!user) return;
      cta.textContent = "Open your home";
      cta.setAttribute("href", "home.html");
    }).catch(function () {});
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", onReady);
  } else {
    onReady();
  }
})();
