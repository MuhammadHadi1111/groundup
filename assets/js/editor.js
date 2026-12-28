/*
 * GroundUp editor.
 * One code box with a language picker.
 * Web languages run in a safe frame. Other languages run on Wandbox.
 * The code is saved on this device.
 */
(function () {
  "use strict";

  var KEY = "groundup_editor_code_v2";
  var ERROR_TYPE = "groundup-editor-error";
  var WANDBOX_URL = "https://wandbox.org/api/compile.json";
  var RUNNING_TEXT = "Running your code. This can take up to 20 seconds.";
  var OFFLINE_TEXT = "The online runner did not answer. Check your internet and press Run again.";
  var STOPPED_TEXT = "Your program stopped with an error.";
  var EMPTY_TEXT = "Your program printed nothing.";
  var IDLE_TEXT = "Press Run to run your code.";
  var TIMEOUT_MS = 60000;

  var STARTERS = {
    html:
      "<!-- Change the words on this page. -->\n" +
      "<h1>Hello from GroundUp</h1>\n" +
      "<p>Change this text, then press Run.</p>\n" +
      "<button id=\"tap\">Tap me</button>\n" +
      "<p id=\"out\">The button has not been pressed yet.</p>\n" +
      "<script>\n" +
      "  document.getElementById(\"tap\").addEventListener(\"click\", function () {\n" +
      "    document.getElementById(\"out\").textContent = \"The button works!\";\n" +
      "  });\n" +
      "<\/script>",
    css:
      "/* Style the demo page below. */\n" +
      "body {\n" +
      "  margin: 0;\n" +
      "  padding: 16px;\n" +
      "  font-family: system-ui, sans-serif;\n" +
      "  color: #0f172a;\n" +
      "  background: #f8fafc;\n" +
      "}\n" +
      "h1 {\n" +
      "  color: #0d9488;\n" +
      "}\n" +
      "p {\n" +
      "  font-size: 16px;\n" +
      "}\n" +
      "button {\n" +
      "  min-height: 44px;\n" +
      "  padding: 10px 18px;\n" +
      "  border: 0;\n" +
      "  border-radius: 999px;\n" +
      "  background: #5eead4;\n" +
      "  color: #05070d;\n" +
      "  font-size: 16px;\n" +
      "  font-weight: 700;\n" +
      "}",
    javascript:
      "// Print two lines on the page.\n" +
      "console.log(\"Hello from GroundUp\");\n" +
      "console.log(\"2 + 3 =\", 2 + 3);",
    python:
      "# Print a greeting.\n" +
      "print(\"Hello from GroundUp\")\n" +
      "print(\"2 + 3 =\", 2 + 3)",
    java:
      "// Print a greeting.\n" +
      "class Main {\n" +
      "    public static void main(String[] args) {\n" +
      "        System.out.println(\"Hello from GroundUp\");\n" +
      "        System.out.println(\"2 + 3 = \" + (2 + 3));\n" +
      "    }\n" +
      "}",
    c:
      "/* Print a greeting. */\n" +
      "#include <stdio.h>\n\n" +
      "int main(void) {\n" +
      "    printf(\"Hello from GroundUp\\n\");\n" +
      "    printf(\"2 + 3 = %d\\n\", 2 + 3);\n" +
      "    return 0;\n" +
      "}",
    cpp:
      "// Print a greeting.\n" +
      "#include <iostream>\n\n" +
      "int main() {\n" +
      "    std::cout << \"Hello from GroundUp\" << std::endl;\n" +
      "    std::cout << \"2 + 3 = \" << (2 + 3) << std::endl;\n" +
      "    return 0;\n" +
      "}",
    csharp:
      "// Print a greeting.\n" +
      "using System;\n\n" +
      "class Program {\n" +
      "    static void Main() {\n" +
      "        Console.WriteLine(\"Hello from GroundUp\");\n" +
      "        Console.WriteLine(\"2 + 3 = \" + (2 + 3));\n" +
      "    }\n" +
      "}",
    typescript:
      "// Print two lines.\n" +
      "const name: string = \"GroundUp\";\n" +
      "console.log(\"Hello from \" + name);\n" +
      "console.log(\"2 + 3 =\", 2 + 3);",
    php:
      "<?php\n" +
      "// Print a greeting.\n" +
      "echo \"Hello from GroundUp\\n\";\n" +
      "echo \"2 + 3 = \" . (2 + 3) . \"\\n\";",
    ruby:
      "# Print a greeting.\n" +
      "puts \"Hello from GroundUp\"\n" +
      "puts \"2 + 3 = #{2 + 3}\"",
    sql:
      "-- Show a small table.\n" +
      "select 'Hello from GroundUp' as message, 2 + 3 as total;",
    bash:
      "# Print a greeting.\n" +
      "echo \"Hello from GroundUp\"\n" +
      "echo \"2 + 3 = $((2 + 3))\"",
    lua:
      "-- Print a greeting.\n" +
      "print(\"Hello from GroundUp\")\n" +
      "print(\"2 + 3 =\", 2 + 3)",
    r:
      "# Print a greeting.\n" +
      "cat(\"Hello from GroundUp\\n\")\n" +
      "cat(\"2 + 3 =\", 2 + 3, \"\\n\")"
  };

  var LANGUAGES = [
    { id: "html", name: "HTML", mode: "web", compiler: "", starter: STARTERS.html },
    { id: "css", name: "CSS", mode: "web", compiler: "", starter: STARTERS.css },
    { id: "javascript", name: "JavaScript", mode: "web", compiler: "", starter: STARTERS.javascript },
    { id: "python", name: "Python", mode: "wandbox", compiler: "cpython-3.13.18", starter: STARTERS.python },
    { id: "java", name: "Java", mode: "wandbox", compiler: "openjdk-jdk-22+36", starter: STARTERS.java },
    { id: "c", name: "C", mode: "wandbox", compiler: "gcc-13.2.0-c", starter: STARTERS.c },
    { id: "cpp", name: "C++", mode: "wandbox", compiler: "gcc-13.2.0", starter: STARTERS.cpp },
    { id: "csharp", name: "C#", mode: "wandbox", compiler: "mono-6.12.0.199", starter: STARTERS.csharp },
    { id: "typescript", name: "TypeScript", mode: "wandbox", compiler: "typescript-5.6.2", starter: STARTERS.typescript },
    { id: "php", name: "PHP", mode: "wandbox", compiler: "php-8.3.12", starter: STARTERS.php },
    { id: "ruby", name: "Ruby", mode: "wandbox", compiler: "ruby-4.0.2", starter: STARTERS.ruby },
    { id: "sql", name: "SQL", mode: "wandbox", compiler: "sqlite-3.46.1", starter: STARTERS.sql },
    { id: "bash", name: "Bash", mode: "wandbox", compiler: "bash", starter: STARTERS.bash },
    { id: "lua", name: "Lua", mode: "wandbox", compiler: "lua-5.4.7", starter: STARTERS.lua },
    { id: "r", name: "R", mode: "wandbox", compiler: "r-4.4.1", starter: STARTERS.r }
  ];

  function findLanguage(langId) {
    for (var i = 0; i < LANGUAGES.length; i += 1) {
      if (LANGUAGES[i].id === langId) return LANGUAGES[i];
    }
    return null;
  }

  function wandboxBody(langId, code) {
    var lang = findLanguage(langId);
    return {
      code: String(code || ""),
      compiler: lang ? lang.compiler : ""
    };
  }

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

  function headStart() {
    return "<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"utf-8\">" +
      "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">";
  }

  function buildDoc(html) {
    return headStart() + errorScript() +
      "</head><body>" + String(html || "") + "</body></html>";
  }

  function buildCssDoc(css) {
    var demo = "<div class=\"demo\">" +
      "<h1>Hello from GroundUp</h1>" +
      "<p>This is a demo page. Your CSS styles these parts.</p>" +
      "<button type=\"button\">Demo button</button>" +
      "</div>";
    return headStart() + errorScript() +
      "<style>" + String(css || "") + "</style>" +
      "</head><body>" + demo + "</body></html>";
  }

  function jsConsoleScript() {
    return "<script>" +
      "(function () {" +
      "var out = document.createElement(\"pre\");" +
      "out.style.cssText = \"margin:0;padding:14px;min-height:100vh;box-sizing:border-box;\" +" +
        "\"font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:15px;line-height:1.5;\" +" +
        "\"white-space:pre-wrap;overflow-wrap:anywhere;background:#05070d;color:#d9f7f1;\";" +
      "document.body.style.margin = \"0\";" +
      "document.body.appendChild(out);" +
      "function line(args) {" +
        "var parts = [];" +
        "for (var i = 0; i < args.length; i += 1) {" +
          "var value = args[i];" +
          "if (typeof value === \"string\") { parts.push(value); }" +
          "else if (typeof value === \"undefined\") { parts.push(\"undefined\"); }" +
          "else {" +
            "try {" +
              "var json = JSON.stringify(value);" +
              "parts.push(json === undefined ? String(value) : json);" +
            "} catch (e) { parts.push(String(value)); }" +
          "}" +
        "}" +
        "return parts.join(\" \");" +
      "}" +
      "console.log = function () {" +
        "out.textContent += line(arguments) + \"\\n\";" +
      "};" +
      "})();" +
      "<\/script>";
  }

  function buildJsDoc(js) {
    return headStart() + errorScript() + "</head><body>" +
      jsConsoleScript() +
      "<script>" + String(js || "") + "<\/script>" +
      "</body></html>";
  }

  function plainError(message) {
    var text = String(message || "").replace(/^Uncaught\s+/i, "").trim();
    if (!text) {
      return "There is a problem in your JavaScript. Check your code, then press Run again.";
    }
    return "There is a problem in your JavaScript: " + text + ". Check your code, then press Run again.";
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

  function loadState() {
    var saved = storageGet();
    var state = { lang: LANGUAGES[0].id, code: {} };
    if (!saved || typeof saved !== "object") return state;
    if (findLanguage(saved.lang)) state.lang = saved.lang;
    if (saved.code && typeof saved.code === "object") {
      LANGUAGES.forEach(function (lang) {
        if (typeof saved.code[lang.id] === "string") state.code[lang.id] = saved.code[lang.id];
      });
    }
    return state;
  }

  function boot() {
    var select = document.getElementById("editor-language");
    var codeBox = document.getElementById("editor-code");
    var runButton = document.getElementById("editor-run");
    var resetButton = document.getElementById("editor-reset");
    var preview = document.getElementById("editor-preview");
    var output = document.getElementById("editor-output");
    var errorBox = document.getElementById("editor-error");
    if (!select || !codeBox || !runButton || !resetButton || !preview || !output) return;

    var state = loadState();
    var running = false;
    var requestNumber = 0;
    var controller = null;

    select.textContent = "";
    LANGUAGES.forEach(function (lang) {
      var option = document.createElement("option");
      option.value = lang.id;
      option.textContent = lang.name;
      select.appendChild(option);
    });

    function currentLang() {
      return findLanguage(state.lang) || LANGUAGES[0];
    }

    function codeFor(langId) {
      if (typeof state.code[langId] === "string") return state.code[langId];
      var lang = findLanguage(langId);
      return lang ? lang.starter : "";
    }

    function save() {
      storageSet({ lang: state.lang, code: state.code });
    }

    function showError(message) {
      if (!errorBox) return;
      errorBox.textContent = plainError(message);
      errorBox.hidden = false;
    }

    function clearError() {
      if (!errorBox) return;
      errorBox.textContent = "";
      errorBox.hidden = true;
    }

    function showPreview() {
      preview.hidden = false;
      output.hidden = true;
    }

    function showOutput(text) {
      preview.hidden = true;
      output.hidden = false;
      output.textContent = text;
    }

    function stopRun() {
      requestNumber += 1;
      if (controller) {
        try { controller.abort(); } catch (e) {}
        controller = null;
      }
      if (running) {
        running = false;
        runButton.disabled = false;
      }
    }

    function renderWeb(langId) {
      clearError();
      showPreview();
      var source = codeBox.value;
      if (langId === "css") preview.srcdoc = buildCssDoc(source);
      else if (langId === "javascript") preview.srcdoc = buildJsDoc(source);
      else preview.srcdoc = buildDoc(source);
    }

    function formatResult(data) {
      var info = data || {};
      var status = info.status === undefined || info.status === null ? "" : String(info.status);
      var compilerError = typeof info.compiler_error === "string" ? info.compiler_error.replace(/\s+$/, "") : "";
      var programOutput = typeof info.program_output === "string" ? info.program_output.replace(/\s+$/, "") : "";
      var programError = typeof info.program_error === "string" ? info.program_error.replace(/\s+$/, "") : "";
      var parts = [];
      if (compilerError) parts.push("Problem in your code:\n" + compilerError);
      if (programOutput) parts.push(programOutput);
      if (programError) parts.push(programError);
      var text = parts.join("\n").trim();
      if (!text) text = status === "0" ? EMPTY_TEXT : STOPPED_TEXT;
      return text;
    }

    function runOnline() {
      stopRun();
      running = true;
      runButton.disabled = true;
      clearError();
      showOutput(RUNNING_TEXT);

      var thisRun = ++requestNumber;
      var lang = currentLang();

      if (typeof fetch !== "function") {
        running = false;
        runButton.disabled = false;
        showOutput(OFFLINE_TEXT);
        return;
      }

      var options = {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(wandboxBody(lang.id, codeBox.value))
      };

      var timer = null;
      if (typeof AbortController !== "undefined") {
        controller = new AbortController();
        options.signal = controller.signal;
        timer = setTimeout(function () {
          try { controller.abort(); } catch (e) {}
        }, TIMEOUT_MS);
      }

      function finish() {
        if (timer) clearTimeout(timer);
        if (thisRun !== requestNumber) return;
        controller = null;
        running = false;
        runButton.disabled = false;
      }

      fetch(WANDBOX_URL, options).then(function (res) {
        return res.json();
      }).then(function (data) {
        if (thisRun !== requestNumber) return;
        showOutput(formatResult(data));
      }).catch(function () {
        if (thisRun !== requestNumber) return;
        showOutput(OFFLINE_TEXT);
      }).then(finish);
    }

    function showIdle() {
      clearError();
      if (currentLang().mode === "web") {
        renderWeb(state.lang);
      } else {
        showOutput(IDLE_TEXT);
      }
    }

    function run() {
      state.code[state.lang] = codeBox.value;
      save();
      var lang = currentLang();
      if (lang.mode === "web") {
        stopRun();
        renderWeb(lang.id);
      } else {
        runOnline();
      }
    }

    window.addEventListener("message", function (event) {
      if (event.source !== preview.contentWindow) return;
      var data = event.data;
      if (!data || data.type !== ERROR_TYPE) return;
      showError(data.message);
    });

    codeBox.addEventListener("input", function () {
      state.code[state.lang] = codeBox.value;
      save();
    });

    select.addEventListener("change", function () {
      var next = findLanguage(select.value) ? select.value : LANGUAGES[0].id;
      if (next === state.lang) return;
      state.code[state.lang] = codeBox.value;
      state.lang = next;
      state.code[next] = codeFor(next);
      codeBox.value = state.code[next];
      save();
      stopRun();
      showIdle();
    });

    runButton.addEventListener("click", run);

    resetButton.addEventListener("click", function () {
      state.code[state.lang] = currentLang().starter;
      codeBox.value = state.code[state.lang];
      stopRun();
      run();
    });

    select.value = state.lang;
    codeBox.value = codeFor(state.lang);
    showIdle();
  }

  if (typeof window !== "undefined") {
    window.GroundUpEditor = {
      key: KEY,
      languages: LANGUAGES,
      starters: STARTERS,
      buildDoc: buildDoc,
      buildCssDoc: buildCssDoc,
      buildJsDoc: buildJsDoc,
      wandboxBody: wandboxBody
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
