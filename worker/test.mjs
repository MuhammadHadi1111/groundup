/*
 * Small test for the worker. No npm packages.
 * Run from the repo root:  node worker/test.mjs
 *
 * It runs the worker's fetch handler against a small in-memory stand-in
 * for the Cloudflare D1 database. The stand-in only knows the SQL that
 * worker/index.js uses.
 */

import { createHash } from "node:crypto";
import worker from "./index.js";

function sha256HexForTest(text) {
  return createHash("sha256").update(text).digest("hex");
}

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
    if (sql === "SELECT id, name, email, pass_hash FROM users WHERE email = ?") {
      const user = this.users.find((u) => u.email.toLowerCase() === String(params[0]).toLowerCase());
      return user ? [{ id: user.id, name: user.name, email: user.email, pass_hash: user.pass_hash }] : [];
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
  const headers = {};
  if (options.origin !== null) headers.Origin = options.origin || ORIGIN;
  if (options.token) headers.Authorization = "Bearer " + options.token;
  let body;
  if (options.raw !== undefined) {
    headers["Content-Type"] = "application/json";
    body = options.raw;
  } else if (options.body !== undefined) {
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

/* ---------- checks ---------- */

const db = new FakeD1();
const email = "Test.User@Example.COM";
const password = "secretpass1";

// CORS preflight
{
  const r = await call(db, "OPTIONS", "/auth/login", { origin: ORIGIN });
  check("OPTIONS preflight returns 204", r.res.status === 204, "status " + r.res.status);
  check("preflight allows the site origin",
    r.res.headers.get("Access-Control-Allow-Origin") === ORIGIN,
    String(r.res.headers.get("Access-Control-Allow-Origin")));
  check("preflight allows the Authorization header",
    String(r.res.headers.get("Access-Control-Allow-Headers")).includes("Authorization"));
}

// Sign up ok
let token = "";
let userId = "";
{
  const r = await call(db, "POST", "/auth/signup", {
    body: { name: "  Test   User ", email, password }
  });
  check("signup returns 201", r.res.status === 201, "status " + r.res.status + " " + r.text);
  check("signup sets JSON content type",
    String(r.res.headers.get("Content-Type")).startsWith("application/json"),
    String(r.res.headers.get("Content-Type")));
  check("signup returns a 64 hex char token", /^[0-9a-f]{64}$/.test(r.data && r.data.token), r.text);
  check("signup lower-cases the email", r.data && r.data.user && r.data.user.email === "test.user@example.com", r.text);
  check("signup cleans the name", r.data && r.data.user && r.data.user.name === "Test User", r.text);
  check("signup returns a user id", !!(r.data && r.data.user && r.data.user.id), r.text);
  check("signup answer has no password data",
    !/pass_hash|password|pbkdf2/.test(r.text), r.text);

  token = r.data.token;
  userId = r.data.user.id;

  const saved = db.users[0];
  check("stored hash uses pbkdf2$100000$salt$hash",
    saved && /^pbkdf2\$100000\$[A-Za-z0-9+/=]+\$[A-Za-z0-9+/=]+$/.test(saved.pass_hash) && saved.pass_hash.split("$").length === 4,
    saved && saved.pass_hash);
  check("stored salt is 16 bytes",
    saved && Buffer.from(saved.pass_hash.split("$")[2], "base64").length === 16);
  check("stored hash is 32 bytes",
    saved && Buffer.from(saved.pass_hash.split("$")[3], "base64").length === 32);
  check("plain password is not stored", saved && !JSON.stringify(saved).includes(password));
  check("session stores only the hash of the token",
    db.sessions.size === 1 && !db.sessions.has(token) && db.sessions.has(sha256HexForTest(token)));
}

// Duplicate email (different case) -> 409
{
  const r = await call(db, "POST", "/auth/signup", {
    body: { name: "Other", email: "TEST.USER@example.com", password: "anotherpass1" }
  });
  check("duplicate email returns 409", r.res.status === 409, "status " + r.res.status);
  check("duplicate email error code", r.data && r.data.error === "email_taken", r.text);
  check("duplicate email message",
    r.data && r.data.message === "That email is already used. Try logging in.", r.text);
}

// Signup checks
{
  const shortPass = await call(db, "POST", "/auth/signup", {
    body: { name: "A", email: "a@example.com", password: "short" }
  });
  check("short password returns 400", shortPass.res.status === 400, "status " + shortPass.res.status);

  const longName = await call(db, "POST", "/auth/signup", {
    body: { name: "x".repeat(41), email: "b@example.com", password: "longenough1" }
  });
  check("long name returns 400", longName.res.status === 400, "status " + longName.res.status);

  const emptyName = await call(db, "POST", "/auth/signup", {
    body: { name: "   ", email: "c@example.com", password: "longenough1" }
  });
  check("empty name returns 400", emptyName.res.status === 400, "status " + emptyName.res.status);

  const badEmail = await call(db, "POST", "/auth/signup", {
    body: { name: "C", email: "not-an-email", password: "longenough1" }
  });
  check("bad email returns 400", badEmail.res.status === 400, "status " + badEmail.res.status);

  const oneCharName = await call(db, "POST", "/auth/signup", {
    body: { name: "Q", email: "q@example.com", password: "longenough1" }
  });
  check("1 char name is ok", oneCharName.res.status === 201, "status " + oneCharName.res.status);
}

// Login ok
let loginToken = "";
{
  const r = await call(db, "POST", "/auth/login", {
    body: { email: "  TEST.USER@EXAMPLE.COM ", password }
  });
  check("login returns 200", r.res.status === 200, "status " + r.res.status + " " + r.text);
  check("login returns token and user",
    !!(r.data && r.data.token && r.data.user && r.data.user.id === userId && r.data.user.email === "test.user@example.com"),
    r.text);
  check("login answer has no password data",
    !/pass_hash|password|pbkdf2/.test(r.text), r.text);
  loginToken = r.data.token;
}

// Wrong password -> 401
{
  const r = await call(db, "POST", "/auth/login", {
    body: { email: "test.user@example.com", password: "wrongpass99" }
  });
  check("wrong password returns 401", r.res.status === 401, "status " + r.res.status);
  check("wrong password error code", r.data && r.data.error === "wrong_credentials", r.text);
  check("wrong password message",
    r.data && r.data.message === "Email or password is not right.", r.text);

  const r2 = await call(db, "POST", "/auth/login", {
    body: { email: "nobody@example.com", password: "whatever123" }
  });
  check("unknown email returns 401", r2.res.status === 401 && r2.data && r2.data.error === "wrong_credentials",
    "status " + r2.res.status);
}

// /auth/user with token
{
  const r = await call(db, "GET", "/auth/user", { token });
  check("/auth/user returns 200", r.res.status === 200, "status " + r.res.status + " " + r.text);
  check("/auth/user returns the user",
    !!(r.data && r.data.user && r.data.user.id === userId && r.data.user.name === "Test User" &&
      r.data.user.email === "test.user@example.com" && Object.keys(r.data.user).length === 3),
    r.text);
  check("/auth/user answer has no password data",
    !/pass_hash|password|pbkdf2/.test(r.text), r.text);
  check("/auth/user has CORS header",
    r.res.headers.get("Access-Control-Allow-Origin") === ORIGIN,
    String(r.res.headers.get("Access-Control-Allow-Origin")));

  const noToken = await call(db, "GET", "/auth/user");
  check("/auth/user without token returns 401",
    noToken.res.status === 401 && noToken.data && noToken.data.error === "not_signed_in",
    "status " + noToken.res.status);

  const badToken = await call(db, "GET", "/auth/user", { token: "0".repeat(64) });
  check("/auth/user with bad token returns 401", badToken.res.status === 401, "status " + badToken.res.status);
}

// CORS
{
  const good = await call(db, "GET", "/auth/user", { token, origin: "http://localhost:3000" });
  check("CORS allows localhost:3000",
    good.res.headers.get("Access-Control-Allow-Origin") === "http://localhost:3000",
    String(good.res.headers.get("Access-Control-Allow-Origin")));

  const bad = await call(db, "GET", "/auth/user", { token, origin: "https://evil.example" });
  check("CORS is not given to other origins",
    bad.res.headers.get("Access-Control-Allow-Origin") === null,
    String(bad.res.headers.get("Access-Control-Allow-Origin")));

  const noOrigin = await call(db, "POST", "/auth/login", {
    origin: null,
    body: { email: "test.user@example.com", password }
  });
  check("requests without Origin still work", noOrigin.res.status === 200, "status " + noOrigin.res.status);
}

// Progress save and read
{
  const unauth = await call(db, "GET", "/progress");
  check("GET /progress without token returns 401", unauth.res.status === 401, "status " + unauth.res.status);

  const put = await call(db, "PUT", "/progress", {
    token,
    body: { key: "hardware/led", value: "done" }
  });
  check("PUT /progress returns 200", put.res.status === 200 && put.data && put.data.ok === true,
    "status " + put.res.status + " " + put.text);

  await call(db, "PUT", "/progress", { token, body: { key: "software/html", value: "started" } });
  const put2 = await call(db, "PUT", "/progress", { token, body: { key: "hardware/led", value: "review" } });
  check("PUT /progress updates an existing key", put2.res.status === 200, "status " + put2.res.status);

  const list = await call(db, "GET", "/progress", { token });
  const rows = (list.data && list.data.progress) || [];
  check("GET /progress returns 200", list.res.status === 200, "status " + list.res.status + " " + list.text);
  check("GET /progress returns 2 rows", rows.length === 2, JSON.stringify(rows));
  check("saved values come back with updated value",
    rows[0] && rows[0].key === "hardware/led" && rows[0].value === "review" &&
      rows[1] && rows[1].key === "software/html" && rows[1].value === "started",
    JSON.stringify(rows));
  check("progress rows have updated_at", rows.every((r) => typeof r.updated_at === "number"));

  const otherUser = await call(db, "POST", "/auth/signup", {
    body: { name: "Second", email: "second@example.com", password: "secondpass1" }
  });
  const otherList = await call(db, "GET", "/progress", { token: otherUser.data.token });
  check("progress is separate for each user",
    otherList.res.status === 200 && otherList.data.progress.length === 0,
    otherList.text);

  const longKey = await call(db, "PUT", "/progress", { token, body: { key: "k".repeat(61), value: "x" } });
  check("key over 60 chars returns 400", longKey.res.status === 400, "status " + longKey.res.status);

  const longValue = await call(db, "PUT", "/progress", { token, body: { key: "k", value: "v".repeat(4001) } });
  check("value over 4000 chars returns 400", longValue.res.status === 400, "status " + longValue.res.status);

  const emptyKey = await call(db, "PUT", "/progress", { token, body: { key: "", value: "x" } });
  check("empty key returns 400", emptyKey.res.status === 400, "status " + emptyKey.res.status);

  const noAuthPut = await call(db, "PUT", "/progress", { body: { key: "a", value: "b" } });
  check("PUT /progress without token returns 401", noAuthPut.res.status === 401, "status " + noAuthPut.res.status);
}

// Logout, then /auth/user -> 401
{
  const out = await call(db, "POST", "/auth/logout", { token });
  check("logout returns ok", out.res.status === 200 && out.data && out.data.ok === true,
    "status " + out.res.status + " " + out.text);

  const after = await call(db, "GET", "/auth/user", { token });
  check("token is dead after logout", after.res.status === 401 && after.data && after.data.error === "not_signed_in",
    "status " + after.res.status);

  const out2 = await call(db, "POST", "/auth/logout", { token });
  check("logout with a dead token still returns ok",
    out2.res.status === 200 && out2.data && out2.data.ok === true, "status " + out2.res.status);

  const otherTokenStillGood = await call(db, "GET", "/auth/user", { token: loginToken });
  check("other sessions stay alive", otherTokenStillGood.res.status === 200,
    "status " + otherTokenStillGood.res.status);
}

// Bad JSON, too large, unknown path
{
  const bad = await call(db, "POST", "/auth/signup", { raw: "{not json" });
  check("bad JSON returns 400", bad.res.status === 400, "status " + bad.res.status);
  check("bad JSON returns a JSON error", bad.data && bad.data.error === "bad_json", bad.text);

  const big = await call(db, "POST", "/auth/login", {
    raw: JSON.stringify({ email: "a@example.com", password: "x".repeat(9000) })
  });
  check("body over 8 KB returns 413", big.res.status === 413, "status " + big.res.status);

  const missing = await call(db, "GET", "/nope");
  check("unknown path returns 404", missing.res.status === 404 && missing.data && missing.data.error === "not_found",
    "status " + missing.res.status);
  check("unknown path has CORS header",
    missing.res.headers.get("Access-Control-Allow-Origin") === ORIGIN,
    String(missing.res.headers.get("Access-Control-Allow-Origin")));

  const wrongMethod = await call(db, "GET", "/auth/signup");
  check("wrong method returns 404", wrongMethod.res.status === 404, "status " + wrongMethod.res.status);
}

/* ---------- result ---------- */

console.log("");
console.log(passed + " passed, " + failed + " failed");
if (failed > 0) process.exit(1);
