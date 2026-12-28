/* Small test for the self-contained Hardware track links. No npm packages.
 * Run from the repo root:  node worker/test-links.mjs
 */

import { readFileSync } from "node:fs";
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

/* ---------- 1. hardware.html has no path to the chooser or Software ---------- */

const hardware = read("hardware.html");
check("hardware.html has no link to lessons.html",
  !/lessons\.html/.test(hardware));
check("hardware.html has no link to software.html",
  !/software\.html/.test(hardware));

/* ---------- 2. track pages do not link to the other track ---------- */

const software = read("software.html");
check("software.html has no link to hardware.html",
  !/hardware\.html/.test(software));

/* ---------- 3. part pages have no chooser or Software links ---------- */

const parts = read("parts.html");
const part = read("part.html");
check("parts.html has no link to lessons.html", !/lessons\.html/.test(parts));
check("parts.html has no link to software.html", !/software\.html/.test(parts));
check("part.html has no link to lessons.html", !/lessons\.html/.test(part));
check("part.html has no link to software.html", !/software\.html/.test(part));

/* ---------- 4. home.html keeps the chooser and both track cards ---------- */

const home = read("home.html");
check("home.html links to lessons.html", /lessons\.htmml/.test(home));
check("home.html links to hardware.html", /hardware\.html/.test(home));
check("home.html links to software.html", /software\.html/.test(home));
check("home.html has no Parts card", !/<h2>\s*Parts\s*<\/h2>/.test(home));
check("home.html has no Parts Soon card",
  !/Parts[\s\S]{0,80}Soon/.test(home));

/* ---------- 5. lesson.js pure helper builds same-track links ---------- */

const lessonJs = read("assets/js/lesson.js");
const sandbox = {
  window: {},
  document: {
    readyState: "complete",
    querySelector: function () { return null; },
    getElementById: function () { return null; },
    addEventListener: function () {}
  }
};
vm.runInNewContext(lessonJs, sandbox, { filename: "assets/js/lesson.js" });

const links =
  sandbox.window.GroundUpLessonLinks ||
  sandbox.window.GROUNDUP_LESSON_LINKS ||
  sandbox.window.GroundUpLessonNav;

check("GroundUpLessonLinks alias exists", !!links);
check("GROUNDUP_LESSON_LINKS alias exists", !!sandbox.window.GROUNDUP_LESSON_LINKS);
check("GroundUpLessonNav alias exists", !!sandbox.window.GroundUpLessonNav);
check("getLessonBackTarget alias exists", typeof sandbox.window.getLessonBackTarget === "function");
check("getLessonNextTarget alias exists", typeof sandbox.window.getLessonNextTarget === "function");

check("back target for hardware is hardware.html",
  links && links.backTarget("hardware") === "hardware.html");
check("back target for software is software.html",
  links && links.backTarget("software") === "software.html");
check("back text for hardware is an arrow plus Hardware",
  links && links.backText("hardware") === "\u2190 Hardware");

check("next target for a mid lesson goes to that lesson",
  links && links.nextTarget("hardware", "l2", false) === "lesson.html?l=l2");

const lastHw = links ? links.nextTarget("hardware", null, true) : null;
check("last hardware lesson next target stays on hardware.html",
  lastHw === "hardware.html",
  String(lastHw));
check("last hardware lesson next target is not lessons.html",
  lastHw !== "lessons.html" && !/lessons\.html/.test(String(lastHw)));
check("last hardware lesson next target is not software.html",
  lastHw !== "software.html" && !/software\.html/.test(String(lastHw)));

const lastSw = links ? links.nextTarget("software", null, true) : null;
check("last software lesson next target stays on software.html",
  lastSw === "software.html",
  String(lastSw));
check("last software lesson next target is not hardware.html",
  lastSw !== "hardware.html" && !/hardware\.html/.test(String(lastSw)));

check("pure helper getLessonBackTarget returns hardware.html",
  sandbox.window.getLessonBackTarget("hardware") === "hardware.html");
check("pure helper getLessonNextTarget returns hardware.html for last hardware lesson",
  sandbox.window.getLessonNextTarget("hardware", null, true) === "hardware.html");

/* ---------- 6. sw.js is bumped to v14 ---------- */

const sw = read("sw.js");
check("sw.js VERSION is v14", /VERSION\s*=\s*"v14"/.test(sw));

console.log("");
console.log(passed + " passed, " + failed + " failed");
if (failed > 0) process.exit(1);
