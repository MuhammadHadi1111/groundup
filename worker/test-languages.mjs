/* Small test for the language data. No npm packages.
 * Run from the repo root:  node worker/test-languages.mjs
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

const dataFile = read("assets/js/languages-data.js");
const sandbox = { window: {} };
vm.runInNewContext(dataFile, sandbox, { filename: "assets/js/languages-data.js" });

const langs = sandbox.window.GROUNDUP_LANGUAGES;
const flat = sandbox.window.GROUNDUP_LANGUAGE_LESSONS;

check("GROUNDUP_LANGUAGES is an array", Array.isArray(langs));
check("there are 24 languages", Array.isArray(langs) && langs.length === 24, String(langs && langs.length));

const ids = Array.isArray(langs) ? langs.map(function (l) { return l && l.id; }) : [];
check("language ids are unique", new Set(ids).size === ids.length, ids.join(","));

const expectedIds = ["html","css","javascript","typescript","python","java","c","cpp","csharp","go","rust","kotlin","swift","dart","php","ruby","sql","bash","lua","r","scratch","assembly","elixir","scala"];
check("language ids match the requested list", ids.join(",") === expectedIds.join(","), ids.join(","));

const stageOrder = { "Basics": 0, "Core": 1, "Advanced": 2 };

Array.isArray(langs) && langs.forEach(function (lang) {
  var label = (lang && lang.id) || "language";
  check(label + ": has a name", typeof lang.name === "string" && lang.name.trim().length > 0);
  check(label + ": has a what line", typeof lang.what === "string" && lang.what.trim().length > 0);
  check(label + ": has a used-for line", typeof lang.usedFor === "string" && lang.usedFor.trim().length > 0);
  check(label + ": has a start-with tip", typeof lang.startWith === "string" && lang.startWith.trim().length > 0);
  check(label + ": has 12 lessons", Array.isArray(lang.lessons) && lang.lessons.length === 12, String(lang.lessons && lang.lessons.length));

  var lessonIds = (lang.lessons || []).map(function (l) { return l && l.id; });
  var uniqueLessonIds = new Set(lessonIds).size === lessonIds.length;
  check(label + ": lesson ids are unique", uniqueLessonIds, lessonIds.join(","));

  var idsInOrder = lessonIds.join(",") === Array.from({ length: 12 }, function (_, i) { return lang.id + "-" + (i + 1); }).join(",");
  check(label + ": lesson ids are in order", idsInOrder, lessonIds.join(","));

  var numbersInOrder = (lang.lessons || []).map(function (l) { return l && l.number; }).join(",") === "1,2,3,4,5,6,7,8,9,10,11,12";
  check(label + ": lesson numbers are in order", numbersInOrder);

  var stages = (lang.lessons || []).map(function (l) { return l && l.stage; });
  check(label + ": first stage is Basics", stages.length && stages[0] === "Basics");
  var stagesMoveUp = stages.every(function (stage, index) {
    if (index === 0) return true;
    var prev = stageOrder[stages[index - 1]];
    var curr = stageOrder[stage];
    if (prev === undefined || curr === undefined) return false;
    return curr >= prev;
  });
  check(label + ": stages move up from Basics", stagesMoveUp, stages.join(","));

  var readyLessons = (lang.lessons || []).filter(function (l) { return l && l.ready === true; });
  check(label + ": has at least 4 ready lessons", readyLessons.length >= 4, String(readyLessons.length));

  readyLessons.forEach(function (lesson, index) {
    var blocks = Array.isArray(lesson.content) ? lesson.content : [];
    check(label + " " + lesson.id + ": has 6 to 10 blocks", blocks.length >= 6 && blocks.length <= 10, String(blocks.length));

    var codeBlock = blocks.filter(function (b) { return b && typeof b.code === "string"; })[0];
    check(label + " " + lesson.id + ": has a code example", !!codeBlock && codeBlock.code.trim().length > 0);

    check(label + " " + lesson.id + ": has a Try it line", typeof lesson.tryIt === "string" && lesson.tryIt.trim().length > 0);

    var questions = Array.isArray(lesson.questions) ? lesson.questions : [];
    check(label + " " + lesson.id + ": has 3 check questions", questions.length === 3, String(questions.length));
    check(label + " " + lesson.id + ": every question has q and a",
      questions.every(function (item) { return item && typeof item.q === "string" && item.q.trim().length > 0 && typeof item.a === "string" && item.a.trim().length > 0; }));
  });
});

check("GROUNDUP_LANGUAGE_LESSONS is an array", Array.isArray(flat));
check("flat lesson count is 288", Array.isArray(flat) && flat.length === 288, String(flat && flat.length));
if (Array.isArray(flat)) {
  var flatIds = flat.map(function (l) { return l && l.id; });
  check("flat lesson ids are unique", new Set(flatIds).size === flatIds.length);
}

console.log("");
console.log(passed + " passed, " + failed + " failed");
if (failed > 0) process.exit(1);
