/*
 * Wires the sign up and log in forms to GroundUp accounts.
 * The form names pick the action: <form data-action="signup|login">.
 */
(function () {
  "use strict";

  function messageOf(form) {
    return form.querySelector(".form-message");
  }

  function show(form, text, kind) {
    var box = messageOf(form);
    if (!box) return;
    box.textContent = text || "";
    box.className = "form-message" + (kind ? " is-" + kind : "");
  }

  function send(event) {
    event.preventDefault();
    var form = event.currentTarget;
    var action = form.getAttribute("data-action");
    var button = form.querySelector("button[type=submit]");
    var data = {
      name: form.elements.name ? form.elements.name.value : "",
      email: form.elements.email.value,
      password: form.elements.password.value
    };

    show(form, "", "");
    button.disabled = true;
    button.dataset.label = button.textContent;
    button.textContent = action === "signup" ? "Making account..." : "Logging in...";

    var task = action === "signup" ? GroundUp.signUp(data) : GroundUp.logIn(data);

    task.then(function (res) {
      button.disabled = false;
      button.textContent = button.dataset.label;
      if (res.ok) {
        location.href = "home.html";
        return;
      }
      show(form, res.message, "error");
    });
  }

  function onReady() {
    var forms = document.querySelectorAll("form[data-action]");
    Array.prototype.forEach.call(forms, function (form) {
      form.addEventListener("submit", send);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", onReady);
  } else {
    onReady();
  }
})();
