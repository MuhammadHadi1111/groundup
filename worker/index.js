/*
 * GroundUp accounts worker for Cloudflare Workers.
 *
 * Plain fetch handler. No npm packages. Uses WebCrypto only.
 * The database is the D1 binding env.DB. See schema.sql for the tables.
 * See README.md for the API list and the setup steps.
 */

const ALLOWED_ORIGINS = [
  "https://muhammadhadi1111.github.io",
  "http://localhost:3000"
];

const MAX_BODY_BYTES = 8192;
const SESSION_MS = 30 * 24 * 60 * 60 * 1000;
const PBKDF2_ITERATIONS = 100000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* ---------- small helpers ---------- */

function corsHeaders(origin) {
  if (!ALLOWED_ORIGINS.includes(origin)) return {};
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, PUT, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}

function json(data, status, origin) {
  const headers = Object.assign({
    "Content-Type": "application/json",
    "Cache-Control": "no-store"
  }, corsHeaders(origin));
  return new Response(JSON.stringify(data), { status: status || 200, headers });
}

function cleanName(value) {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
}

function cleanEmail(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

function isEmail(email) {
  return email.length <= 254 && EMAIL_RE.test(email);
}

function bytesToB64(bytes) {
  let text = "";
  for (let i = 0; i < bytes.length; i++) text += String.fromCharCode(bytes[i]);
  return btoa(text);
}

function b64ToBytes(text) {
  const raw = atob(text);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

function bytesToHex(bytes) {
  let text = "";
  for (let i = 0; i < bytes.length; i++) text += bytes[i].toString(16).padStart(2, "0");
  return text;
}

function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

/* ---------- passwords and tokens ---------- */

async function deriveBits(password, salt, iterations) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  return crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: salt, iterations: iterations, hash: "SHA-256" },
    key,
    256
  );
}

async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const bits = await deriveBits(password, salt, PBKDF2_ITERATIONS);
  const hash = new Uint8Array(bits);
  return "pbkdf2$" + PBKDF2_ITERATIONS + "$" + bytesToB64(salt) + "$" + bytesToB64(hash);
}

async function verifyPassword(password, stored) {
  const parts = String(stored || "").split("$");
  if (parts.length !== 4 || parts[0] !== "pbkdf2") return false;
  const iterations = Number(parts[1]);
  if (!Number.isInteger(iterations) || iterations < 1) return false;
  let salt;
  let expected;
  try {
    salt = b64ToBytes(parts[2]);
    expected = b64ToBytes(parts[3]);
  } catch (err) {
    return false;
  }
  const bits = await deriveBits(password, salt, iterations);
  return safeEqual(new Uint8Array(bits), expected);
}

async function sha256Hex(text) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return bytesToHex(new Uint8Array(digest));
}

function bearerToken(request) {
  const header = request.headers.get("Authorization") || "";
  const match = /^Bearer\s+(\S+)$/i.exec(header.trim());
  return match ? match[1] : "";
}

async function makeSession(env, userId) {
  const tokenBytes = crypto.getRandomValues(new Uint8Array(32));
  const token = bytesToHex(tokenBytes);
  const tokenHash = await sha256Hex(token);
  const now = Date.now();
  await env.DB
    .prepare("INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)")
    .bind(tokenHash, userId, now, now + SESSION_MS)
    .run();
  return token;
}

/* Returns { id, name, email } for a good token, or null. */
async function userFromRequest(request, env) {
  const token = bearerToken(request);
  if (!token) return null;
  const tokenHash = await sha256Hex(token);
  const session = await env.DB
    .prepare("SELECT token_hash, user_id, expires_at FROM sessions WHERE token_hash = ?")
    .bind(tokenHash)
    .first();
  if (!session) return null;
  if (Number(session.expires_at) <= Date.now()) {
    await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(tokenHash).run();
    return null;
  }
  const user = await env.DB
    .prepare("SELECT id, name, email FROM users WHERE id = ?")
    .bind(session.user_id)
    .first();
  if (!user) return null;
  return { id: user.id, name: user.name, email: user.email };
}

/* ---------- request body ---------- */

async function readJson(request, origin) {
  const length = Number(request.headers.get("Content-Length") || 0);
  if (length > MAX_BODY_BYTES) {
    return { response: json({ error: "too_large", message: "The data is too big." }, 413, origin) };
  }
  const text = await request.text();
  if (new TextEncoder().encode(text).length > MAX_BODY_BYTES) {
    return { response: json({ error: "too_large", message: "The data is too big." }, 413, origin) };
  }
  let body;
  try {
    body = JSON.parse(text);
  } catch (err) {
    return { response: json({ error: "bad_json", message: "The data is not valid JSON." }, 400, origin) };
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { response: json({ error: "bad_json", message: "The data is not valid JSON." }, 400, origin) };
  }
  return { body: body };
}

/* ---------- answers used more than once ---------- */

function badRequest(message, origin) {
  return json({ error: "bad_request", message: message }, 400, origin);
}

function notSignedIn(origin) {
  return json({ error: "not_signed_in", message: "Please log in." }, 401, origin);
}

function emailTaken(origin) {
  return json({
    error: "email_taken",
    message: "That email is already used. Try logging in."
  }, 409, origin);
}

function wrongCredentials(origin) {
  return json({
    error: "wrong_credentials",
    message: "Email or password is not right."
  }, 401, origin);
}

/* ---------- routes ---------- */

async function handleSignup(request, env, origin) {
  const parsed = await readJson(request, origin);
  if (parsed.response) return parsed.response;
  const body = parsed.body;

  const name = cleanName(body.name);
  const email = cleanEmail(body.email);
  const password = typeof body.password === "string" ? body.password : "";

  if (name.length < 1) return badRequest("Please type your name.", origin);
  if (name.length > 40) return badRequest("Use 40 characters or less for the name.", origin);
  if (!isEmail(email)) return badRequest("Please type a valid email address.", origin);
  if (password.length < 8) return badRequest("Use at least 8 characters for the password.", origin);
  if (password.length > 100) return badRequest("Use 100 characters or less for the password.", origin);

  const existing = await env.DB
    .prepare("SELECT id FROM users WHERE email = ?")
    .bind(email)
    .first();
  if (existing) return emailTaken(origin);

  const id = crypto.randomUUID();
  const passHash = await hashPassword(password);
  try {
    await env.DB
      .prepare("INSERT INTO users (id, name, email, pass_hash, created_at) VALUES (?, ?, ?, ?, ?)")
      .bind(id, name, email, passHash, Date.now())
      .run();
  } catch (err) {
    const text = String((err && err.message) || err).toUpperCase();
    if (text.includes("UNIQUE")) return emailTaken(origin);
    throw err;
  }

  const token = await makeSession(env, id);
  return json({ token: token, user: { id: id, name: name, email: email } }, 201, origin);
}

async function handleLogin(request, env, origin) {
  const parsed = await readJson(request, origin);
  if (parsed.response) return parsed.response;
  const body = parsed.body;

  const email = cleanEmail(body.email);
  const password = typeof body.password === "string" ? body.password : "";

  if (!isEmail(email)) return badRequest("Please type a valid email address.", origin);
  if (!password) return badRequest("Please type your password.", origin);
  if (password.length > 100) return wrongCredentials(origin);

  const row = await env.DB
    .prepare("SELECT id, name, email, pass_hash FROM users WHERE email = ?")
    .bind(email)
    .first();
  if (!row) return wrongCredentials(origin);
  const good = await verifyPassword(password, row.pass_hash);
  if (!good) return wrongCredentials(origin);

  const token = await makeSession(env, row.id);
  return json({ token: token, user: { id: row.id, name: row.name, email: row.email } }, 200, origin);
}

async function handleLogout(request, env, origin) {
  const token = bearerToken(request);
  if (!token) return notSignedIn(origin);
  const tokenHash = await sha256Hex(token);
  await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(tokenHash).run();
  return json({ ok: true }, 200, origin);
}

async function handleUser(request, env, origin) {
  const user = await userFromRequest(request, env);
  if (!user) return notSignedIn(origin);
  return json({ user: user }, 200, origin);
}

async function handleProgressList(request, env, origin) {
  const user = await userFromRequest(request, env);
  if (!user) return notSignedIn(origin);
  const result = await env.DB
    .prepare('SELECT "key", value, updated_at FROM progress WHERE user_id = ? ORDER BY "key"')
    .bind(user.id)
    .all();
  const rows = (result && result.results) || [];
  const progress = rows.map(function (row) {
    return { key: row.key, value: row.value, updated_at: row.updated_at };
  });
  return json({ progress: progress }, 200, origin);
}

async function handleProgressSave(request, env, origin) {
  const user = await userFromRequest(request, env);
  if (!user) return notSignedIn(origin);

  const parsed = await readJson(request, origin);
  if (parsed.response) return parsed.response;
  const body = parsed.body;

  const key = typeof body.key === "string" ? body.key.trim() : "";
  if (key.length < 1 || key.length > 60) {
    return badRequest("The key must be 1 to 60 characters.", origin);
  }
  let value;
  if (typeof body.value === "string") {
    value = body.value;
  } else if (body.value === undefined || body.value === null) {
    value = "";
  } else {
    value = JSON.stringify(body.value);
  }
  if (value.length > 4000) return badRequest("The value must be 4000 characters or less.", origin);

  const now = Date.now();
  await env.DB
    .prepare(
      'INSERT INTO progress (user_id, "key", value, updated_at) VALUES (?, ?, ?, ?) ' +
      'ON CONFLICT(user_id, "key") DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at'
    )
    .bind(user.id, key, value, now)
    .run();
  return json({ ok: true, key: key, updated_at: now }, 200, origin);
}

/* ---------- worker entry ---------- */

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    try {
      const path = new URL(request.url).pathname.replace(/\/+$/, "") || "/";
      const method = request.method;

      if (path === "/auth/signup" && method === "POST") return await handleSignup(request, env, origin);
      if (path === "/auth/login" && method === "POST") return await handleLogin(request, env, origin);
      if (path === "/auth/logout" && method === "POST") return await handleLogout(request, env, origin);
      if (path === "/auth/user" && method === "GET") return await handleUser(request, env, origin);
      if (path === "/progress" && method === "GET") return await handleProgressList(request, env, origin);
      if (path === "/progress" && method === "PUT") return await handleProgressSave(request, env, origin);

      return json({ error: "not_found", message: "This address does not exist." }, 404, origin);
    } catch (err) {
      return json({
        error: "server_error",
        message: "Something went wrong. Please try again."
      }, 500, origin);
    }
  }
};
