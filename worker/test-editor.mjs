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
check("editor.html has the page wrapper", /<div class="page">/.test(editorHtml));
check("editor.html has the backdrop", /class="backdrop"/.test(editorHtml));
check("editor.html has the footer", /class="wrap site-foot"/.test(editorHtml));
check("editor.html brand links to home.html",
  /<a class="brand" href="home\.html">/.test(editorHtml));
check("editor.html has a Lessons link",
  /<a class="head-link" href="lessons\.html">Lessons<\/a>/.test(editorHtml));

/* ---------- 2. three boxes, two buttons, labels and frame ---------- */

check("editor.html has three textareas",
  (editorHtml.match(/<textarea\b/g) || []).length === 3);
check("editor.html has the HTML box", /id="editor-html"/.test(editorHtml));
check("editor.html has the CSS box", /id="editor-css"/.test(editorHtml));
check("editor.html has the JavaScript box", /id="editor-js"/.test(editorHtml));
check("HTML box has a label", /<label[^>]*for="editor-html"[^>]*>HTML<\/label>/.test(editorHtml));
check("CSS box has a label", /<label[^>]*for="editor-css"[^>]*>CSS<\/label>/.test(editorHtml));
check("JavaScript box has a label", /<label[^>]*for="editor-js"[^>]*>JavaScript<\/label>/.test(editorHtml));
check("Run is a real button", /<button[^>]*id="editor-run"[^>]*type="button"[^>]*>Run<\/button>/.test(editorHtml));
check("Reset is a real button", /<button[^>]*id="editor-reset"[^>]*type="button"[^>]*>Reset<\/button>/.test(editorHtml));

const frame = (editorHtml.match(/<iframe\b[^>]*>/) || [""])[0];
check("editor.html has a preview iframe", frame.length > 0);
check("preview iframe has sandbox allow-scripts", /sandbox="allow-scripts"/.test(frame), frame);
check("preview iframe uses srcdoc", /\bsrcdoc=/.test(frame), frame);
check("preview iframe has a title", /title="[^"]+"/.test(frame), frame);
check("editor.html has an error message box", /id="editor-error"/.test(editorHtml));

/* ---------- 3. no external libraries or CDN links ---------- */

check("editor.html has no external links",
  !/(?:src|href)\s*=\s*["'](?:https?:)?\/\//i.test(editorHtml));
check("editor.css has no external links", !/https?:\/\//i.test(editorCss));
check("editor.js has no external links", !/https?:\/\//i.test(editorJs));
check("editor.js does not import libraries", !/\bimport\s*\(/.test(editorJs) && !/\brequire\(/.test(editorJs));
check("editor.html has no CDN text", !/cdn/i.test(editorHtml));

/* ---------- 4. editor script behavior ---------- */

const sandbox = { window: {} };
vm.runInNewContext(editorJs, sandbox, { filename: "assets/js/editor.js" });
const editor = sandbox.window.GroundUpEditor;

check("editor.js exposes GroundUpEditor", !!editor);
check("editor.js uses localStorage", /localStorage/.test(editorJs));
check("editor.js uses key groundup_editor_code_v1", editor && editor.key === "groundup_editor_code_v1");
check("starter example has a heading", editor && /<h1>/.test(editor.starter.html));
check("starter example has a paragraph", editor && /<p>/.test(editor.starter.html));
check("starter example has a button", editor && /<button/.test(editor.starter.html));
check("starter example has CSS colour", editor && /#[0-9a-f]{3,6}/i.test(editor.starter.css));
check("starter example has a JavaScript line", editor && /addEventListener/.test(editor.starter.js));

const doc = editor
  ? editor.buildDoc("<h1>Hi</h1>", "body { color: red; }", "var answer = 42;")
  : "";
check("buildDoc puts HTML in the body", /<body>[\s\S]*<h1>Hi<\/h1>/.test(doc));
check("buildDoc puts CSS in a style block", /<style>body \{ color: red; \}<\/style>/.test(doc));
check("buildDoc puts JavaScript in a script block", /var answer = 42;/.test(doc));
check("buildDoc catches script errors", /addEventListener\("error"/.test(doc));

/* ---------- 5. home page links to the editor ---------- */

const home = read("home.html");
const homeCards = home.split('<li class="card">').slice(1).map((part) => part.split("</li>")[0]);
const editorCard = homeCards.find((card) => /<h2>\s*Editor\s*<\/h2>/.test(card)) || "";

check("home.html has an Editor card", editorCard.length > 0);
check("home.html Editor card links to editor.html",
  /class="card-link"[^>]*href="editor\.html"/.test(editorCard), editorCard);
check("home.html Editor card no longer says Soon", !/Soon/.test(editorCard), editorCard);
check("home.html Editor card has an Open or Try it tag",
  /<span class="tag">(Open|Try it)<\/span>/.test(editorCard), editorCard);

/* ---------- 6. lessons page lists the editor card after both tracks ---------- */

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
await new Promise(function (resolve) { setTimeout(resolve, 0); });

function cardInfo(li) {
  const link = li.children[0] || {};
  const head = (link.children && link.children[0]) || {};
  const parts = head.children || [];
  const h2 = parts.find(function (n) { return n.tagName === "H2"; }) || {};
  const tag = parts.find(function (n) { return n.tagName === "SPAN"; }) || {};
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
  lessonCards.map(function (c) { return c.title; }).join(",") === "Hardware,Software,Editor",
  lessonCards.map(function (c) { return c.title; }).join(","));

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

/* ---------- 7. service worker lists the new files and new version ---------- */

const sw = read("sw.js");
const filesBlock = (sw.match(/var FILES = \[[\s\S]*?\];/) || [""])[0];
check("sw.js VERSION is v15", /VERSION\s*=\s*"v15"/.test(sw));
check("sw.js FILES lists editor.html", /"editor\.html"/.test(filesBlock));
check("sw.js FILES lists assets/css/editor.css", /"assets\/css\/editor\.css"/.test(filesBlock));
check("sw.js FILES lists assets/js/editor.js", /"assets\/js\/editor\.js"/.test(filesBlock));

console.log("");
console.log(passed + " passed, " + failed + " failed");
if (failed > 0) process.exit(1);
