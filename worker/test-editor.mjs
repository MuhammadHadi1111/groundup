/* Small test for the editor page. No npm packages.
 * Run from the repo root:  node worker/test-editor.mjs
 */

import { readFileSync, existsSync } from "node:fs";
import vm from "node:vm";

const root = new URL("../", import.meta.url);

function read(path) {
  return readFileSync(new URL(path, root), "utf8");
}

let passed = 0;
let failed = 0;

function check(name, cond, extra) {
  if (cond) {
    passed++;
    console.log("ok - " + name);
  } else {
    failed++;
    console.error("not ok - " + name + (extra ? " :: " + extra : ""));
  }
}

function fileExists(path) {
  return existsSync(new URL(path, root));
}

const WANDBOX_URL = "https://wandbox.org/api/compile.json";

const EXPECTED_LANGS = [
  ["html", "HTML", "web", ""],
  ["css", "CSS", "web", ""],
  ["javascript", "JavaScript", "web", ""],
  ["python", "Python", "wandbox", "cpython-3.13.18"],
  ["java", "Java", "wandbox", "openjdk-jdk-22+36"],
  ["c", "C", "wandbox", "gcc-13.2.0-c"],
  ["cpp", "C++", "wandbox", "gcc-13.2.0"],
  ["csharp", "C#", "wandbox", "mono-6.12.0.199"],
  ["typescript", "TypeScript", "wandbox", "typescript-5.6.2"],
  ["php", "PHP", "wandbox", "php-8.3.12"],
  ["ruby", "Ruby", "wandbox", "ruby-4.0.2"],
  ["sql", "SQL", "wandbox", "sqlite-3.46.1"],
  ["bash", "Bash", "wandbox", "bash"],
  ["lua", "Lua", "wandbox", "lua-5.4.7"],
  ["r", "R", "wandbox", "r-4.4.1"]
];

/* ---------- 1. editor page files ---------- */

check("editor.html exists", fileExists("editor.html"));
check("assets/css/editor.css exists", fileExists("assets/css/editor.css"));
check("assets/js/editor.js exists", fileExists("assets/js/editor.js"));

const editorHtml = read("editor.html");
const editorCss = read("assets/css/editor.css");
const editorJs = read("assets/js/editor.js");

check("editor.html has the GroundUp title",
  /<title>\s*Editor - GroundUp\s*<\/title>/.test(editorHtml));
check("editor.html links style.css", /href="assets\/css\/style\.css"/.test(editorHtml));
check("editor.html links editor.css", /href="assets\/css\/editor\.css"/.test(editorHtml));
check("editor.html links editor.js", /<script src="assets\/js\/editor\.js"><\/script>/.test(editorHtml));
check("editor.html links pwa.js", /<script src="assets\/js\/pwa\.js"><\/script>/.test(editorHtml));
check("editor.html has the page wrapper", /<div class="page">/.test(editorHtml));
check("editor.html has the backdrop", /class="backdrop"/.test(editorHtml));
check("editor.html has the footer", /class="wrap site-foot"/.test(editorHtml));
check("editor.html brand links to home.html",
  /<a class="brand" href="home\.html">/.test(editorHtml));
check("editor.html has a Lessons link",
  /<a class="head-link" href="lessons\.html">Lessons<\/a>/.test(editorHtml));

/* ---------- 2. one editor, language picker, buttons and result area ---------- */

check("editor.html has the Editor heading", /<h1>\s*Editor\s*<\/h1>/.test(editorHtml));
check("editor.html has the new sub line",
  editorHtml.includes("Pick a language, write code and press Run. Your code stays on this device."));
check("editor.html has the Language label",
  /<label[^>]*for="editor-language"[^>]*>Language<\/label>/.test(editorHtml));

const selectTag = (editorHtml.match(/<select\b[^>]*>/) || [""])[0];
check("editor.html has the language select", /id="editor-language"/.test(selectTag), selectTag);
check("language label comes before the select",
  editorHtml.indexOf('for="editor-language"') < editorHtml.indexOf('id="editor-language"'));
check("editor.html has exactly one textarea",
  (editorHtml.match(/<textarea\b/g) || []).length === 1,
  String((editorHtml.match(/<textarea\b/g) || []).length));

const codeTag = (editorHtml.match(/<textarea\b[^>]*>/) || [""])[0];
check("editor.html has the code box", /id="editor-code"/.test(codeTag), codeTag);
check("code box turns off spellcheck", /spellcheck="false"/.test(codeTag), codeTag);
check("code box turns off wrap", /wrap="off"/.test(codeTag), codeTag);
check("code box turns off autocorrect", /autocorrect="off"/.test(codeTag), codeTag);

check("editor.html has no old HTML box", !/id="editor-html"/.test(editorHtml));
check("editor.html has no old CSS box", !/id="editor-css"/.test(editorHtml));
check("editor.html has no old JavaScript box", !/id="editor-js"/.test(editorHtml));
check("editor.html has no old grid", !/editor-grid/.test(editorHtml));

check("Run is a real button",
  /<button[^>]*id="editor-run"[^>]*type="button"[^>]*>Run<\/button>/.test(editorHtml));
check("Reset is a real button",
  /<button[^>]*id="editor-reset"[^>]*type="button"[^>]*>Reset<\/button>/.test(editorHtml));

const errorTag = (editorHtml.match(/<p\b[^>]*id="editor-error"[^>]*>/) || [""])[0];
check("error box is hidden by default", /\shidden(?:\s|>|=)/.test(errorTag), errorTag);

const frame = (editorHtml.match(/<iframe\b[^>]*>/) || [""])[0];
check("editor.html has a preview iframe", frame.length > 0);
check("preview iframe has sandbox allow-scripts", /sandbox="allow-scripts"/.test(frame), frame);
check("preview iframe uses srcdoc", /\bsrcdoc=/.test(frame), frame);
check("preview iframe has a title", /title="[^"]+"/.test(frame), frame);

const outputTag = (editorHtml.match(/<pre\b[^>]*id="editor-output"[^>]*>/) || [""])[0];
check("editor.html has the output box", /id="editor-output"/.test(outputTag), outputTag);
check("output box is hidden by default", /\shidden(?:\s|>|=)/.test(outputTag), outputTag);

check("editor.css sets a tall code box on phones",
  /\.editor-code\s*\{[^}]*min-height:\s*max\(360px,\s*55vh\)/s.test(editorCss));
check("editor.css sets the code box height on wide screens",
  /@media\s*\(min-width:\s*780px\)\s*\{[\s\S]*\.editor-code\s*\{[^}]*min-height:\s*420px/s.test(editorCss));
check("editor.css uses a monospace code font",
  /\.editor-code\s*\{[^}]*monospace/s.test(editorCss));
check("editor.css sets 16px code text",
  /\.editor-code\s*\{[^}]*font-size:\s*16px/s.test(editorCss));
check("editor.css styles the language select with a big tap area",
  /\.editor-select\s*\{[^}]*min-height:\s*(4[4-9]|[5-9][0-9])px/s.test(editorCss));
check("editor.css styles the output box", /\.editor-output\s*\{/.test(editorCss));
check("editor.css hides the preview when hidden is set",
  /\.editor-preview\[hidden\]/.test(editorCss));
check("editor.css hides the output when hidden is set",
  /\.editor-output\[hidden\]/.test(editorCss));

/* ---------- 3. no external libraries, only the Wandbox endpoint ---------- */

check("editor.html has no external links",
  !/(?:src|href)\s*=\s*["'](?:https?:)?\/\//i.test(editorHtml));
check("editor.css has no external links", !/https?:\/\//i.test(editorCss));
const jsUrls = editorJs.match(/https?:\/\/[^"'\s)]+/g) || [];
check("editor.js only references the Wandbox endpoint",
  jsUrls.length === 1 && jsUrls[0] === WANDBOX_URL, jsUrls.join(","));
check("editor.js does not import libraries",
  !/\bimport\s*\(/.test(editorJs) && !/\brequire\(/.test(editorJs));
check("editor.html has no CDN text", !/cdn/i.test(editorHtml));

/* ---------- 4. editor script API ---------- */

check("editor.js uses a 60 second timeout", /60000/.test(editorJs));
check("editor.js uses AbortController", /AbortController/.test(editorJs));
check("editor.js has the running line",
  editorJs.includes("Running your code. This can take up to 20 seconds."));
check("editor.js has the offline line",
  editorJs.includes("The online runner did not answer. Check your internet and press Run again."));
check("editor.js has the stopped line",
  editorJs.includes("Your program stopped with an error."));
check("editor.js has the compiler error label",
  editorJs.includes("Problem in your code:"));

const sandbox = { window: {} };
vm.runInNewContext(editorJs, sandbox, { filename: "assets/js/editor.js" });
const editor = sandbox.window.GroundUpEditor;

check("editor.js exposes GroundUpEditor", !!editor);
check("editor.js save key is groundup_editor_code_v2",
  editor && editor.key === "groundup_editor_code_v2", editor && editor.key);
check("editor.js no longer uses the v1 key", !/groundup_editor_code_v1/.test(editorJs));

const langs = (editor && editor.languages) || [];
const starters = (editor && editor.starters) || {};

check("editor.js exposes 15 languages", langs.length === EXPECTED_LANGS.length, String(langs.length));
check("language ids are in the right order",
  langs.map((l) => l && l.id).join(",") === EXPECTED_LANGS.map((e) => e[0]).join(","),
  langs.map((l) => l && l.id).join(","));
check("language names are in the right order",
  langs.map((l) => l && l.name).join(",") === EXPECTED_LANGS.map((e) => e[1]).join(","),
  langs.map((l) => l && l.name).join(","));
check("first three languages run in the page",
  langs.slice(0, 3).every((l) => l && l.mode === "web") &&
  langs.slice(3).every((l) => l && l.mode === "wandbox"),
  langs.map((l) => l && l.mode).join(","));

const bannedIds = ["go", "golang", "rust", "swift", "scala", "elixir", "kotlin", "dart", "assembly", "asm"];
const bannedNames = ["Go", "Rust", "Swift", "Scala", "Elixir", "Kotlin", "Dart", "Assembly"];
check("no failed Wandbox languages are in the list",
  !langs.some((l) => bannedIds.includes(String(l && l.id).toLowerCase())) &&
  !langs.some((l) => bannedNames.includes(l && l.name)),
  langs.map((l) => l && l.name).join(","));

EXPECTED_LANGS.forEach(function (expected) {
  const id = expected[0];
  const lang = langs.find((item) => item && item.id === id) || {};

  check(id + ": name is " + expected[1], lang.name === expected[1], String(lang.name));
  check(id + ": mode is " + expected[2], lang.mode === expected[2], String(lang.mode));
  check(id + ": compiler is " + (expected[3] || "empty"),
    lang.compiler === expected[3], String(lang.compiler));
  check(id + ": starter is not empty",
    typeof lang.starter === "string" && lang.starter.trim().length > 0);
  check(id + ": starters map matches",
    editor && editor.starters && editor.starters[id] === lang.starter);
  check(id + ": starter is short", typeof lang.starter === "string" && lang.starter.length <= 600);
});

check("HTML starter has a heading", /<h1>\s*Hello from GroundUp\s*<\/h1>/.test(starters.html || ""));
check("HTML starter has a paragraph", /<p\b/.test(starters.html || ""));
check("HTML starter has a button", /<button\b/.test(starters.html || ""));
check("HTML starter has a click script",
  /addEventListener\(\s*["']click["']/.test(starters.html || ""));
check("CSS starter has a teal colour",
  /#5eead4|#0d9488|teal/i.test(starters.css || ""));
check("CSS starter has a rounded button",
  /button\s*\{[^}]*border-radius/s.test(starters.css || ""));
check("JavaScript starter logs a line", /console\.log\(/.test(starters.javascript || ""));
check("Java starter uses a non public Main class",
  /\bclass\s+Main\b/.test(starters.java || "") &&
  !/public\s+class\s+Main/.test(starters.java || ""));
check("PHP starter starts with <?php", /^<\?php/.test(starters.php || ""));
check("SQL starter uses select", /\bselect\b/i.test(starters.sql || ""));

EXPECTED_LANGS.slice(3).forEach(function (expected) {
  const id = expected[0];
  check(id + ": starter prints a line",
    /print|console\.log|printf|cout|Console\.WriteLine|echo|puts|select|cat/i.test(starters[id] || ""),
    String(starters[id]));
});

const pyBody = editor && editor.wandboxBody
  ? editor.wandboxBody("python", "print('hi')")
  : null;
check("wandboxBody for python has the source code",
  pyBody && pyBody.code === "print('hi')", JSON.stringify(pyBody));
check("wandboxBody for python has the python compiler",
  pyBody && pyBody.compiler === "cpython-3.13.18", JSON.stringify(pyBody));
check("wandboxBody for python has only code and compiler",
  pyBody && Object.keys(pyBody).sort().join(",") === "code,compiler", JSON.stringify(pyBody));

const javaSource = "class Main { public static void main(String[] args) { System.out.println(1); } }";
const javaBody = editor && editor.wandboxBody
  ? editor.wandboxBody("java", javaSource)
  : null;
check("wandboxBody for java has the source code",
  javaBody && javaBody.code === javaSource, JSON.stringify(javaBody));
check("wandboxBody for java has the java compiler",
  javaBody && javaBody.compiler === "openjdk-jdk-22+36", JSON.stringify(javaBody));
check("wandboxBody output is JSON with code and compiler",
  /^\{"code":".*","compiler":"[^"]*"\}$/.test(JSON.stringify(pyBody || {})),
  JSON.stringify(pyBody));

const doc = editor ? editor.buildDoc("<h1>Hi</h1>\n<p>There</p>") : "";
check("buildDoc is a full page",
  /^<!DOCTYPE html>/i.test(doc) && /<meta name="viewport"/.test(doc));
check("buildDoc puts the HTML in the body",
  /<body><h1>Hi<\/h1>\n<p>There<\/p><\/body>/.test(doc), doc);
check("buildDoc catches script errors", /addEventListener\("error"/.test(doc));
check("buildDoc sends errors to the parent",
  /parent\.postMessage/.test(doc) && /groundup-editor-error/.test(doc));

const cssDoc = editor ? editor.buildCssDoc("body { color: red; }") : "";
check("buildCssDoc puts the CSS in a style block",
  /<style>body \{ color: red; \}<\/style>/.test(cssDoc), cssDoc);
check("buildCssDoc puts the demo parts in a div",
  /<div\b[^>]*>[\s\S]*<h1>[\s\S]*<p>[\s\S]*<button\b[\s\S]*<\/div>/.test(cssDoc), cssDoc);
check("buildCssDoc catches script errors", /addEventListener\("error"/.test(cssDoc));

const jsDoc = editor ? editor.buildJsDoc("console.log('hi')") : "";
check("buildJsDoc wraps the code in a small page",
  /^<!DOCTYPE html>/i.test(jsDoc) &&
  /<body>[\s\S]*console\.log\('hi'\)[\s\S]*<\/body>/.test(jsDoc), jsDoc);
check("buildJsDoc replaces console.log on the page",
  /console\.log\s*=\s*function/.test(jsDoc));
check("buildJsDoc shows logged lines as text",
  /textContent\s*\+=/.test(jsDoc) && /createElement\("pre"\)/.test(jsDoc));
check("buildJsDoc uses a monospace block", /monospace/.test(jsDoc));
check("buildJsDoc catches script errors", /addEventListener\("error"/.test(jsDoc));
check("buildJsDoc sends errors to the parent",
  /parent\.postMessage/.test(jsDoc) && /groundup-editor-error/.test(jsDoc));

/* ---------- 5. editor page behavior with a small fake DOM ---------- */

function makeElement(id) {
  const handlers = {};
  return {
    id: id,
    tagName: "",
    value: "",
    textContent: "",
    srcdoc: "",
    hidden: false,
    disabled: false,
    children: [],
    contentWindow: {},
    appendChild: function (child) {
      this.children.push(child);
      return child;
    },
    addEventListener: function (type, fn) {
      if (!handlers[type]) handlers[type] = [];
      handlers[type].push(fn);
    },
    fire: function (type, event) {
      (handlers[type] || []).forEach(function (fn) { fn(event || {}); });
    }
  };
}

const elements = {};
["editor-language", "editor-code", "editor-run", "editor-reset",
  "editor-preview", "editor-output", "editor-error"].forEach(function (id) {
  elements[id] = makeElement(id);
});
elements["editor-preview"].hidden = false;
elements["editor-output"].hidden = true;
elements["editor-error"].hidden = true;

const store = {};
store["groundup_editor_code_v2"] = JSON.stringify({
  lang: "css",
  code: { css: "h1 { color: red; }" }
});

const storage = {
  getItem: function (key) {
    return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null;
  },
  setItem: function (key, value) {
    store[key] = String(value);
  }
};

const winHandlers = {};
const win = {
  localStorage: storage,
  addEventListener: function (type, fn) {
    if (!winHandlers[type]) winHandlers[type] = [];
    winHandlers[type].push(fn);
  }
};

const fakeDoc = {
  readyState: "complete",
  getElementById: function (id) { return elements[id] || null; },
  createElement: function (tag) {
    const el = makeElement("");
    el.tagName = tag.toUpperCase();
    return el;
  },
  addEventListener: function () {}
};

const calls = [];
let nextAnswer = {
  status: "0",
  compiler_error: "",
  program_output: "Hi\n",
  program_error: ""
};
let fetchFails = false;

function fakeFetch(url, options) {
  calls.push({ url: url, options: options });
  if (fetchFails) return Promise.reject(new Error("network"));
  return Promise.resolve({
    json: function () { return Promise.resolve(nextAnswer); }
  });
}

const bootSandbox = {
  window: win,
  document: fakeDoc,
  fetch: fakeFetch,
  setTimeout: setTimeout,
  clearTimeout: clearTimeout,
  console: console
};
vm.runInNewContext(editorJs, bootSandbox, { filename: "assets/js/editor.js" });

const select = elements["editor-language"];
const codeBox = elements["editor-code"];
const runButton = elements["editor-run"];
const resetButton = elements["editor-reset"];
const preview = elements["editor-preview"];
const output = elements["editor-output"];
const errorBox = elements["editor-error"];

check("boot fills the language picker with 15 options", select.children.length === 15,
  String(select.children.length));
check("boot fills the language picker in order",
  select.children.map((c) => c.value).join(",") === EXPECTED_LANGS.map((e) => e[0]).join(","),
  select.children.map((c) => c.value).join(","));
check("boot restores the last language", select.value === "css", select.value);
check("boot restores the saved code", codeBox.value === "h1 { color: red; }", codeBox.value);
check("boot shows the preview for a web language",
  preview.hidden === false && output.hidden === true);
check("boot renders the saved CSS", /<style>h1 \{ color: red; \}<\/style>/.test(preview.srcdoc));
check("boot hides the error line", errorBox.hidden === true && errorBox.textContent === "");

select.value = "python";
select.fire("change");
let saved = JSON.parse(store["groundup_editor_code_v2"]);
check("language change loads the python starter",
  codeBox.value === editor.starters.python, codeBox.value);
check("language change shows the output box",
  output.hidden === false && preview.hidden === true);
check("language change shows the idle line",
  output.textContent === "Press Run to run your code.", output.textContent);
check("language change hides the old error", errorBox.hidden === true);
check("language change saves the new language", saved.lang === "python", JSON.stringify(saved.lang));
check("language change keeps the old CSS code", saved.code.css === "h1 { color: red; }");
check("language change saves the python starter", saved.code.python === editor.starters.python);

codeBox.value = 'print("Hi")';
codeBox.fire("input");
saved = JSON.parse(store["groundup_editor_code_v2"]);
check("typing saves the code", saved.code.python === 'print("Hi")', JSON.stringify(saved));
check("typing keeps the data shape",
  saved.lang === "python" && typeof saved.code === "object" &&
  !Array.isArray(saved.code) && Object.keys(saved).sort().join(",") === "code,lang",
  JSON.stringify(saved));

calls.length = 0;
nextAnswer = { status: "0", compiler_error: "", program_output: "Hi\n", program_error: "" };
runButton.fire("click");
check("Run disables the button while running", runButton.disabled === true);
check("Run shows the running line first",
  output.textContent === "Running your code. This can take up to 20 seconds.",
  output.textContent);
check("Run sends one POST to Wandbox",
  calls.length === 1 && calls[0].url === WANDBOX_URL && calls[0].options.method === "POST",
  calls.length ? calls[0].url : "no call");
check("Run sends the JSON content type",
  !!(calls[0] && calls[0].options.headers &&
    calls[0].options.headers["Content-Type"] === "application/json"));
const sent = calls[0] ? JSON.parse(calls[0].options.body) : {};
check("Run sends the python code and compiler",
  sent.code === 'print("Hi")' && sent.compiler === "cpython-3.13.18", JSON.stringify(sent));
await new Promise((resolve) => setTimeout(resolve, 0));
check("Run shows the program output", output.textContent === "Hi", output.textContent);
check("Run enables the button when done", runButton.disabled === false);

nextAnswer = { status: "1", compiler_error: "bad line", program_output: "", program_error: "" };
runButton.fire("click");
await new Promise((resolve) => setTimeout(resolve, 0));
check("compiler error shows the label first",
  output.textContent === "Problem in your code:\nbad line", JSON.stringify(output.textContent));

nextAnswer = { status: "1", compiler_error: "", program_output: "out line\n", program_error: "err line" };
runButton.fire("click");
await new Promise((resolve) => setTimeout(resolve, 0));
check("output comes before the program error",
  output.textContent === "out line\nerr line", JSON.stringify(output.textContent));

nextAnswer = { status: "1", compiler_error: "bad", program_output: "out", program_error: "err" };
runButton.fire("click");
await new Promise((resolve) => setTimeout(resolve, 0));
check("compiler error, output and program error show in order",
  output.textContent === "Problem in your code:\nbad\nout\nerr",
  JSON.stringify(output.textContent));

nextAnswer = { status: "1", compiler_error: "", program_output: "", program_error: "" };
runButton.fire("click");
await new Promise((resolve) => setTimeout(resolve, 0));
check("empty failed run shows the stopped line",
  output.textContent === "Your program stopped with an error.", output.textContent);

fetchFails = true;
runButton.fire("click");
await new Promise((resolve) => setTimeout(resolve, 0));
check("failed request shows the offline line",
  output.textContent === "The online runner did not answer. Check your internet and press Run again.",
  output.textContent);
check("failed request enables the button", runButton.disabled === false);
fetchFails = false;

select.value = "html";
select.fire("change");
check("switching to HTML shows the preview again",
  preview.hidden === false && output.hidden === true);
check("switching to HTML loads its starter", codeBox.value === editor.starters.html);
check("switching to HTML renders the starter",
  /<h1>Hello from GroundUp<\/h1>/.test(preview.srcdoc));

(winHandlers["message"] || []).forEach(function (fn) {
  fn({
    source: preview.contentWindow,
    data: { type: "groundup-editor-error", message: "TypeError: bad thing" }
  });
});
check("script errors show a plain message",
  errorBox.hidden === false &&
  errorBox.textContent ===
    "There is a problem in your JavaScript: TypeError: bad thing. Check your code, then press Run again.",
  errorBox.textContent);

select.value = "css";
select.fire("change");
check("language change hides the old error",
  errorBox.hidden === true && errorBox.textContent === "");

codeBox.value = "h1 { color: blue; }";
codeBox.fire("input");
resetButton.fire("click");
check("Reset puts the CSS starter back", codeBox.value === editor.starters.css);
check("Reset renders the CSS starter again",
  preview.srcdoc.includes("<style>" + editor.starters.css + "</style>"));
saved = JSON.parse(store["groundup_editor_code_v2"]);
check("Reset saves the starter", saved.lang === "css" && saved.code.css === editor.starters.css);

select.value = "python";
select.fire("change");
calls.length = 0;
nextAnswer = {
  status: "0",
  compiler_error: "",
  program_output: "Hello from GroundUp\n",
  program_error: ""
};
resetButton.fire("click");
await new Promise((resolve) => setTimeout(resolve, 0));
check("Reset runs the online starter again",
  calls.length === 1 && output.textContent === "Hello from GroundUp", output.textContent);

/* ---------- 6. home page links to the editor ---------- */

const home = read("home.html");
const homeCards = home.split('<li class="card">').slice(1).map((part) => part.split("</li>")[0]);
const editorCard = homeCards.find((card) => /<h2>\s*Editor\s*<\/h2>/.test(card)) || "";

check("home.html has an Editor card", editorCard.length > 0);
check("home.html Editor card links to editor.html",
  /class="card-link"[^>]*href="editor\.html"/.test(editorCard), editorCard);
check("home.html Editor card no longer says Soon", !/Soon/.test(editorCard), editorCard);
check("home.html Editor card has an Open or Try it tag",
  /<span class="tag">(Open|Try it)<\/span>/.test(editorCard), editorCard);

/* ---------- 7. lessons page lists the editor card after both tracks ---------- */

function makeNode(tag) {
  const node = {
    tagName: tag.toUpperCase(),
    className: "",
    href: "",
    children: [],
    appendChild: function (child) {
      this.children.push(child);
      return child;
    }
  };
  let text = "";
  Object.defineProperty(node, "textContent", {
    get: function () { return text; },
    set: function (value) {
      text = value;
      if (value === "") node.children.length = 0;
    }
  });
  return node;
}

const trackCards = makeNode("ul");
const cardsSandbox = {
  window: {
    GROUNDUP_TRACKS: [
      { id: "hardware", name: "Hardware", description: "Parts and boards.", lessons: [] },
      { id: "software", name: "Software", description: "Programs and the web.", lessons: [] }
    ],
    GroundUpProgress: {
      load: function () { return Promise.resolve({ done: {}, hint: false }); }
    }
  },
  document: {
    readyState: "complete",
    getElementById: function (id) { return id === "track-cards" ? trackCards : null; },
    createElement: makeNode,
    addEventListener: function () {}
  }
};
cardsSandbox.GroundUpProgress = cardsSandbox.window.GroundUpProgress;
vm.runInNewContext(read("assets/js/tracks-home.js"), cardsSandbox, {
  filename: "assets/js/tracks-home.js"
});
await new Promise((resolve) => setTimeout(resolve, 0));

function cardInfo(li) {
  const link = li.children[0] || {};
  const head = (link.children && link.children[0]) || {};
  const parts = head.children || [];
  const h2 = parts.find((n) => n.tagName === "H2") || {};
  const tag = parts.find((n) => n.tagName === "SPAN") || {};
  const p = (link.children && link.children[1]) || {};
  return {
    className: li.className,
    linkClass: link.className,
    href: link.href,
    headClass: head.className,
    title: h2.textContent || "",
    tagClass: tag.className,
    tag: tag.textContent || "",
    text: p.textContent || ""
  };
}

const lessonCards = trackCards.children.map(cardInfo);
check("lessons card list has 3 cards after redraw", lessonCards.length === 3, String(lessonCards.length));
check("lessons cards order is Hardware, Software, Editor",
  lessonCards.map((c) => c.title).join(",") === "Hardware,Software,Editor",
  lessonCards.map((c) => c.title).join(","));

const editorLessonCard = lessonCards[2] || {};
check("lessons Editor card uses card classes",
  editorLessonCard.className === "card" &&
  editorLessonCard.linkClass === "card-link" &&
  editorLessonCard.headClass === "card-head",
  JSON.stringify(editorLessonCard));
check("lessons Editor card links to editor.html",
  editorLessonCard.href === "editor.html", String(editorLessonCard.href));
check("lessons Editor card has the Open tag",
  editorLessonCard.tag === "Open" && editorLessonCard.tagClass === "tag",
  String(editorLessonCard.tag));
check("lessons Editor card has the short line",
  editorLessonCard.text === "Write HTML, CSS and JavaScript. Run it and see the result.",
  String(editorLessonCard.text));

/* ---------- 8. service worker lists the new files and new version ---------- */

const sw = read("sw.js");
const filesBlock = (sw.match(/var FILES = \[[\s\S]*?\];/) || [""])[0];
check("sw.js VERSION is v16", /VERSION\s*=\s*"v16"/.test(sw));
check("sw.js FILES lists editor.html", /"editor\.html"/.test(filesBlock));
check("sw.js FILES lists assets/css/editor.css", /"assets\/css\/editor\.css"/.test(filesBlock));
check("sw.js FILES lists assets/js/editor.js", /"assets\/js\/editor\.js"/.test(filesBlock));

console.log("");
console.log(passed + " passed, " + failed + " failed");
if (failed > 0) process.exit(1);
