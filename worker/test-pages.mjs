/*
 * Small test for the lesson pages and lesson progress. No npm packages.
 * Run from the repo root:  node worker/test-pages.mjs
 *
 * Checks:
 *   1. assets/js/lessons-data.js has 4 lessons with unique ids,
 *      short content, a Try it line and 3 quick check questions.
 *   2. The worker saves and reads progress for lesson keys.
 *
 * The worker runs against a small in-memory stand-in for the Cloudflare
 * D1 database. The stand-in only knows the SQL that worker/index.js uses.
 */

import { readFileSync } from "node:fs";
import vm from "node:vm";
import worker from "./index.js";

/* ---------- in-memory D1 stand-in ---------- */

class FakeStatement {
  constructor(db, sql) {
    this.db = db;
    this.sql = String(sql).replace(/\s+/g, " ").trim();
    this.params = [];
  }

  bind(...params) {
    this.params = params;
    return this;
  }

  async first(column) {
    const rows = this.db.select(this.sql, this.params);
    if (!rows.length) return null;
    return column ? rows[0][column] : rows[0];
  }

  async all() {
    return { results: this.db.select(this.sql, this.params), success: true, meta: {} };
  }

  async run() {
    this.db.change(this.sql, this.params);
    return { success: true, meta: { changes: 1 } };
  }
}

class FakeD1 {
  constructor() {
    this.users = [];
    this.sessions = new Map();
    this.progress = new Map();
  }

  prepare(sql) {
    return new FakeStatement(this, sql);
  }

  select(sql, params) {
    if (sql === "SELECT id FROM users WHERE email = ?") {
      const user = this.users.find((u) => u.email.toLowerCase() === String(params[0]).toLowerCase());
      return user ? [{ id: user.id }] : [];
    }
    if (sql === "SELECT id, name, email FROM users WHERE id = ?") {
      const user = this.users.find((u) => u.id === params[0]);
      return user ? [{ id: user.id, name: user.name, email: user.email }] : [];
    }
    if (sql === "SELECT token_hash, user_id, expires_at FROM sessions WHERE token_hash = ?") {
      const row = this.sessions.get(params[0]);
      return row ? [{ token_hash: row.token_hash, user_id: row.user_id, expires_at: row.expires_at }] : [];
    }
    if (sql === 'SELECT "key", value, updated_at FROM progress WHERE user_id = ? ORDER BY "key"') {
      const rows = [];
      for (const row of this.progress.values()) {
        if (row.user_id === params[0]) {
          rows.push({ key: row.key, value: row.value, updated_at: row.updated_at });
        }
      }
      rows.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
      return rows;
    }
    throw new Error("FakeD1: unknown SELECT: " + sql);
  }

  change(sql, params) {
    if (sql === "INSERT INTO users (id, name, email, pass_hash, created_at) VALUES (?, ?, ?, ?, ?)") {
      const email = String(params[2]).toLowerCase();
      if (this.users.some((u) => u.email.toLowerCase() === email)) {
        throw new Error("UNIQUE constraint failed: users.email");
      }
      this.users.push({
        id: params[0],
        name: params[1],
        email: params[2],
        pass_hash: params[3],
        created_at: params[4]
      });
      return;
    }
    if (sql === "INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)") {
      if (this.sessions.has(params[0])) throw new Error("UNIQUE constraint failed: sessions.token_hash");
      this.sessions.set(params[0], {
        token_hash: params[0],
        user_id: params[1],
        created_at: params[2],
        expires_at: params[3]
      });
      return;
    }
    if (sql === "DELETE FROM sessions WHERE token_hash = ?") {
      this.sessions.delete(params[0]);
      return;
    }
    if (sql.startsWith('INSERT INTO progress (user_id, "key", value, updated_at) VALUES (?, ?, ?, ?)')) {
      this.progress.set(params[0] + "\u0000" + params[1], {
        user_id: params[0],
        key: params[1],
        value: params[2],
        updated_at: params[3]
      });
      return;
    }
    throw new Error("FakeD1: unknown change: " + sql);
  }
}

/* ---------- tiny test runner ---------- */

const API = "https://groundup-api.example";
const ORIGIN = "https://muhammadhadi1111.github.io";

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

async function call(db, method, path, options = {}) {
  const headers = { Origin: ORIGIN };
  if (options.token) headers.Authorization = "Bearer " + options.token;
  let body;
  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(options.body);
  }
  const request = new Request(API + path, { method, headers, body });
  const res = await worker.fetch(request, { DB: db });
  const text = await res.text();
  let data = null;
  try {
    data = JSON.parse(text);
  } catch (err) {
    data = null;
  }
  return { res, data, text };
}

/* ---------- 1. lessons data ---------- */

const dataFile = new URL("../assets/js/lessons-data.js", import.meta.url);
const sandbox = { window: {} };
vm.runInNewContext(readFileSync(dataFile, "utf8"), sandbox, {
  filename: "assets/js/lessons-data.js"
});
const lessons = sandbox.window.GROUNDUP_LESSONS;

function isText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function allText(value, out = []) {
  if (typeof value === "string") out.push(value);
  if (Array.isArray(value)) value.forEach((v) => allText(v, out));
  if (value && typeof value === "object") Object.values(value).forEach((v) => allText(v, out));
  return out;
}

check("lessons data is an array", Array.isArray(lessons));
const list = Array.isArray(lessons) ? lessons : [];
check("there are 4 lessons", list.length === 4, String(list.length));

const ids = list.map((lesson) => lesson && lesson.id);
check("lesson ids are l1 to l4", ids.join(",") === "l1,l2,l3,l4", ids.join(","));
check("lesson ids are unique", new Set(ids).size === ids.length, ids.join(","));

list.forEach((lesson, index) => {
  const label = (lesson && lesson.id) || "lesson " + (index + 1);
  const isLesson = !!lesson && typeof lesson === "object";

  check(label + ": number is " + (index + 1), isLesson && lesson.number === index + 1,
    isLesson ? String(lesson.number) : "missing");
  check(label + ": has a short title", isLesson && isText(lesson.title) && lesson.title.length <= 40,
    isLesson ? String(lesson.title) : "missing");
  check(label + ": has a one line summary",
    isLesson && isText(lesson.summary) && !lesson.summary.includes("\n"),
    isLesson ? String(lesson.summary) : "missing");

  const content = isLesson && Array.isArray(lesson.content) ? lesson.content : [];
  const blocksOk = content.every((block) => {
    if (!block || typeof block !== "object") return false;
    if (isText(block.p)) return true;
    if (Array.isArray(block.list)) return block.list.length > 0 && block.list.every(isText);
    if (isText(block.code)) return true;
    return false;
  });
  check(label + ": has 6 to 12 text blocks", content.length >= 6 && content.length <= 12, String(content.length));
  check(label + ": every block is plain text", blocksOk);

  check(label + ": has a Try it line", isLesson && isText(lesson.tryIt) && lesson.tryIt.length <= 220,
    isLesson ? String(lesson.tryIt) : "missing");

  const questions = isLesson && Array.isArray(lesson.questions) ? lesson.questions : [];
  check(label + ": has 3 quick check questions", questions.length === 3, String(questions.length));
  check(label + ": every question has a question and an answer",
    questions.every((item) => item && isText(item.q) && isText(item.a)));

  const text = allText(lesson).join(" ");
  check(label + ": text has no HTML tags", !/<|>/.test(text));
});

/* ---------- 2. worker progress with lesson keys ---------- */

const db = new FakeD1();
const email = "learner@example.com";
const password = "lessonpass1";

const signup = await call(db, "POST", "/auth/signup", {
  body: { name: "Lesson Learner", email, password }
});
check("test user can sign up", signup.res.status === 201 && !!(signup.data && signup.data.token),
  "status " + signup.res.status);
const token = (signup.data && signup.data.token) || "";
const lessonKeys = ids.map((id) => "lesson-" + id);

{
  const noAuth = await call(db, "GET", "/progress");
  check("GET /progress without token returns 401", noAuth.res.status === 401, "status " + noAuth.res.status);

  const put = await call(db, "PUT", "/progress", {
    token,
    body: { key: "lesson-l1", value: "done" }
  });
  check("PUT /progress saves lesson-l1 as done",
    put.res.status === 200 && put.data && put.data.ok === true && put.data.key === "lesson-l1",
    "status " + put.res.status + " " + put.text);

  const again = await call(db, "PUT", "/progress", {
    token,
    body: { key: "lesson-l1", value: "done" }
  });
  check("saving the same lesson again works", again.res.status === 200, "status " + again.res.status);

  const listAfterOne = await call(db, "GET", "/progress", { token });
  const oneRow = (listAfterOne.data && listAfterOne.data.progress) || [];
  check("GET /progress returns the lesson row once",
    listAfterOne.res.status === 200 && oneRow.length === 1 &&
      oneRow[0].key === "lesson-l1" && oneRow[0].value === "done",
    listAfterOne.text);

  for (const key of lessonKeys.slice(1)) {
    const saved = await call(db, "PUT", "/progress", { token, body: { key, value: "done" } });
    check("PUT /progress saves " + key, saved.res.status === 200, "status " + saved.res.status);
  }

  const all = await call(db, "GET", "/progress", { token });
  const rows = (all.data && all.data.progress) || [];
  check("GET /progress returns all 4 lesson keys",
    rows.length === 4 && lessonKeys.every((key, i) => rows[i] && rows[i].key === key && rows[i].value === "done"),
    JSON.stringify(rows));

  const other = await call(db, "POST", "/auth/signup", {
    body: { name: "Other Learner", email: "other.learner@example.com", password: "otherpass1" }
  });
  const otherList = await call(db, "GET", "/progress", { token: other.data.token });
  check("lesson progress is separate for each user",
    otherList.res.status === 200 && otherList.data.progress.length === 0,
    otherList.text);

  const logout = await call(db, "POST", "/auth/logout", { token });
  check("logout returns ok", logout.res.status === 200 && logout.data && logout.data.ok === true,
    "status " + logout.res.status);

  const afterLogout = await call(db, "GET", "/progress", { token });
  check("GET /progress after logout returns 401", afterLogout.res.status === 401,
    "status " + afterLogout.res.status);
}

/* ---------- result ---------- */

console.log("");
console.log(passed + " passed, " + failed + " failed");
if (failed > 0) process.exit(1);
