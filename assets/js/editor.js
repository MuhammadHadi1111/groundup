/*
 * GroundUp editor.
 * Builds one page from the HTML, CSS and JavaScript boxes,
 * runs it in a safe frame and saves the code on this device.
 */
(function () {
  "use strict";

  var KEY = "groundup_editor_code_v1";
  var ERROR_TYPE = "groundup-editor-error";

  var STARTER = {
    html:
      "<h1>Hello from GroundUp</h1>\n" +
      "<p>Change this text, then press Run.</p>\n" +
      "<button id=\"tap\">Tap me</button>\n" +
      "<p id=\"out\">The button has not been pressed yet.</p>",
    css:
      "body {\n" +
      "  margin: 0;\n" +
      "  padding: 16px;\n" +
      "  font-family: system-ui, sans-serif;\n" +
      "  color: #0f172a;\n" +
      "  background: #f8fafc;\n" +
      "}\n" +
      "h1 { color: #0d9488; }\n" +
      "button {\n" +
      "  min-height: 44px;\n" +
      "  padding: 10px 18px;\n" +
      "  border: 0;\n" +
      "  border-radius: 10px;\n" +
      "  background: #5eead4;\n" +
      "  font-size: 16px;\n" +
      "  font-weight: 700;\n" +
      "}",
    js:
      "document.getElementById(\"tap\").addEventListener(\"click\", function () { " +
      "document.getElementById(\"out\").textContent = \"The button works!\"; });"
  };

  function errorScript() {
    return "<script>" +
      "window.addEventListener(\"error\", function (event) {" +
      "var msg = event && event.message ? event.message : \"The script stopped with an error.\";" +
      "try { parent.postMessage({ type: \"" + ERROR_TYPE + "\", message: String(msg) }, \"*\"); } catch (e) {}" +
      "}, true);" +
      "window.addEventListener(\"unhandledrejection\", function (event) {" +
      "var reason = event && event.reason;" +
      "var msg = \"The script stopped with an error.\";" +
      "if (reason && reason.message) msg = reason.message;" +
      "else if (reason) msg = String(reason);" +
      "try { parent.postMessage({ type: \"" + ERROR_TYPE + "\", message: msg }, \"*\"); } catch (e) {}" +
      "});" +
      "<\/script>";
  }

  function buildDoc(html, css, js) {
    return "<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"utf-8\">" +
      "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">" +
      errorScript() +
      "<style>" + String(css || "") + "</style>" +
      "</head><body>" + String(html || "") +
      "<script>" + String(js || "") + "<\/script>" +
      "</body></html>";
  }

  function plainError(message) {
    var text = String(message || "").replace(/^Uncaught\s+/i, "").trim();
    if (!text) {
      return "There is a problem in your JavaScript. Check the JavaScript box, then press Run again.";
    }
    return "There is a problem in your JavaScript: " + text + ". Check the JavaScript box, then press Run again.";
  }

  function storageGet() {
    try {
      return JSON.parse(window.localStorage.getItem(KEY) || "null");
    } catch (e) {
      return null;
    }
  }

  function storageSet(data) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(data));
    } catch (e) {}
  }

  function boot() {
    var htmlBox = document.getElementById("editor-html");
    var cssBox = document.getElementById("editor-css");
    var jsBox = document.getElementById("editor-js");
    var runButton = document.getElementById("editor-run");
    var resetButton = document.getElementById("editor-reset");
    var preview = document.getElementById("editor-preview");
    var errorBox = document.getElementById("editor-error");
    if (!htmlBox || !cssBox || !jsBox || !runButton || !resetButton || !preview) return;

    var errorText = null;

    function showError(message) {
      errorText = plainError(message);
      if (!errorBox) return;
      errorBox.textContent = errorText;
      errorBox.hidden = false;
    }

    function clearError() {
      errorText = null;
      if (!errorBox) return;
      errorBox.textContent = "";
      errorBox.hidden = true;
    }

    function save() {
      storageSet({
        html: htmlBox.value,
        css: cssBox.value,
        js: jsBox.value
      });
    }

    function load() {
      var saved = storageGet();
      if (!saved || typeof saved !== "object") saved = STARTER;
      htmlBox.value = typeof saved.html === "string" ? saved.html : STARTER.html;
      cssBox.value = typeof saved.css === "string" ? saved.css : STARTER.css;
      jsBox.value = typeof saved.js === "string" ? saved.js : STARTER.js;
    }

    function render() {
      clearError();
      preview.srcdoc = buildDoc(htmlBox.value, cssBox.value, jsBox.value);
    }

    window.addEventListener("message", function (event) {
      if (event.source !== preview.contentWindow) return;
      var data = event.data;
      if (!data || data.type !== ERROR_TYPE) return;
      showError(data.message);
    });

    htmlBox.addEventListener("input", save);
    cssBox.addEventListener("input", save);
    jsBox.addEventListener("input", save);

    runButton.addEventListener("click", function () {
      save();
      render();
    });

    resetButton.addEventListener("click", function () {
      htmlBox.value = STARTER.html;
      cssBox.value = STARTER.css;
      jsBox.value = STARTER.js;
      save();
      render();
    });

    load();
    render();
  }

  if (typeof window !== "undefined") {
    window.GroundUpEditor = {
      key: KEY,
      starter: STARTER,
      buildDoc: buildDoc
    };
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", boot);
    } else {
      boot();
    }
  }
})();
