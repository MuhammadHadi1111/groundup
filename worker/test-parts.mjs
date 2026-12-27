/* Small test for the hardware parts library. No npm packages.
 * Run from the repo root:  node worker/test-parts.mjs
 */

import { readFileSync } from "node:fs";
import vm from "node:vm";

const dataFile = new URL("../assets/js/parts-data.js", import.meta.url);
const sandbox = { window: {} };
vm.runInNewContext(readFileSync(dataFile, "utf8"), sandbox, {
  filename: "assets/js/parts-data.js"
});

const parts = sandbox.window.GROUNDUP_PARTS;
const helpers = sandbox.window.GroundUpParts || sandbox.window.GROUNDUP_PARTS_HELPERS || {};
const neighbors = helpers.neighbors || helpers.getNeighbors || sandbox.window.getPartNeighbors;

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

function isText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

check("parts data is an array", Array.isArray(parts));
check("there are at least 72 parts", Array.isArray(parts) && parts.length >= 72, String(parts && parts.length));

const ids = Array.isArray(parts) ? parts.map((p) => p && p.id) : [];
check("part ids are unique", new Set(ids).size === ids.length, String(ids.length));

const categories = [];
const seen = {};
if (Array.isArray(parts)) {
  parts.forEach((p) => {
    if (p && p.category && !seen[p.category]) {
      seen[p.category] = true;
      categories.push(p.category);
    }
  });
}
check("there are 7 categories", categories.length === 7, String(categories.length));

categories.forEach((category) => {
  const count = parts.filter((p) => p && p.category === category).length;
  check(category + ": has at least 3 parts", count >= 3, String(count));
});

if (Array.isArray(parts)) {
  parts.forEach((part, index) => {
    const label = (part && part.id) || "part " + (index + 1);
    check(label + ": has a name", isText(part && part.name));
    check(label + ": has a category", isText(part && part.category));
    check(label + ": what is non-empty", isText(part && part.what));
    check(label + ": how has 2 to 4 blocks",
      Array.isArray(part && part.how) && part.how.length >= 2 && part.how.length <= 4 &&
        part.how.every(isText),
      String(part && part.how && part.how.length));
    check(label + ": use has 2 to 5 steps",
      Array.isArray(part && part.use) && part.use.length >= 2 && part.use.length <= 5 &&
        part.use.every(isText),
      String(part && part.use && part.use.length));
    check(label + ": usedIn is non-empty", isText(part && part.usedIn));
    check(label + ": tip is non-empty", isText(part && part.tip));
  });
}

check("neighbor helper exists", typeof neighbors === "function");

if (typeof neighbors === "function" && Array.isArray(parts)) {
  categories.forEach((category) => {
    const same = parts.filter((p) => p && p.category === category);
    same.forEach((part, index) => {
      const expectedPrev = same[(index - 1 + same.length) % same.length].id;
      const expectedNext = same[(index + 1) % same.length].id;
      const result = neighbors(part.id) || {};
      check(part.id + ": prev neighbor is right", result.prev === expectedPrev,
        JSON.stringify(result));
      check(part.id + ": next neighbor is right", result.next === expectedNext,
        JSON.stringify(result));
    });
  });
  const missing = neighbors("no-such-part");
  check("neighbor helper returns nulls for a missing id",
    missing && missing.prev === null && missing.next === null,
    JSON.stringify(missing));
}

console.log("");
console.log(passed + " passed, " + failed + " failed");
if (failed > 0) process.exit(1);