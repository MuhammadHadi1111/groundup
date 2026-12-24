/*
 * Home page after login: greets the user, shows the account mode,
 * and wires the Log out button.
 */
(function () {
  "use strict";

  function onReady() {
    GroundUp.guard().then(function (user) {
      var first = user.name.split(" ")[0] || user.name;
      var hello = document.getElementById("hello");
      var meta = document.getElementById("account-meta");
      if (hello) hello.textContent = "Hello, " + first + "!";
      if (meta) meta.textContent = user.email;

      var note = document.getElementById("mode-note");
      if (note && GroundUp.mode === "local") {
        note.textContent = "This is the first version. Your account is saved on this device only.";
        note.hidden = false;
      }

      var out = document.getElementById("logout");
      if (out) {
        out.addEventListener("click", function () {
          out.disabled = true;
          GroundUp.logOut().then(function () {
            location.replace("index.html");
          });
        });
      }
    }).catch(function () {});
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", onReady);
  } else {
    onReady();
  }
})();
