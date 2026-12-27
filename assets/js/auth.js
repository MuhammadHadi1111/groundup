/*
 * GroundUp accounts.
 *
 * Two modes, same calls:
 *   cloud  - real accounts with the GroundUp worker (when config.js has apiUrl)
 *   local  - accounts saved in this browser only (when apiUrl is empty)
 *
 * Calls:
 *   GroundUp.signUp({ name, email, password })
 *   GroundUp.logIn({ email, password })
 *   GroundUp.logOut()
 *   GroundUp.currentUser()
 *   GroundUp.refresh()    // checks a saved cloud session
 *   GroundUp.guard()      // sends a visitor to login.html when not logged in
 *   GroundUp.getProgress()          // reads saved progress from the worker
 *   GroundUp.saveProgress(key, val) // saves one progress item in the worker
 *
 * Every call returns a Promise with { ok, user, message }.
 */
(function () {
  "use strict";

  var cfg = window.GROUNDUP_CONFIG || {};
  var cloud = !!(cfg.apiUrl && String(cfg.apiUrl).trim());
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var OFFLINE_MESSAGE = "Log in needs internet.";
  var WRONG_MESSAGE = "Email or password is not right.";

  /* Keys for real accounts. Only the token and the name/email are saved. */
  var TOKEN_KEY = "groundup_token";
  var USER_KEY = "groundup_user";

  /* Old keys for device-only accounts. */
  var SESSION_KEY = "groundup.session";
  var USERS_KEY = "groundup.local.users";

  /* When real accounts are on, old device-only data is not used any more. */
  if (cloud) {
    try {
      localStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(USERS_KEY);
    } catch (e) {}
  }

  /* ---------- small text helpers ---------- */

  function cleanEmail(email) {
    return String(email || "").trim().toLowerCase();
  }

  function cleanName(name) {
    return String(name || "").trim().replace(/\s+/g, " ");
  }

  function nameFromEmail(email) {
    return cleanEmail(email).split("@")[0] || "friend";
  }

  /* ---------- local mode helpers (device only) ---------- */

  function readUsers() {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY) || "{}");
    } catch (e) {
      return {};
    }
  }

  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  /* A small one-way hash. Good enough for local mode only. */
  function hashText(text) {
    var h1 = 0x811c9dc5;
    var h2 = 0x01000193;
    for (var i = 0; i < text.length; i++) {
      var c = text.charCodeAt(i);
      h1 = (h1 ^ c) * 16777619 >>> 0;
      h2 = (h2 + c) * 2654435761 >>> 0;
    }
    return h1.toString(16) + h2.toString(16);
  }

  function makeSalt() {
    var a = new Uint8Array(12);
    if (window.crypto && crypto.getRandomValues) {
      crypto.getRandomValues(a);
    } else {
      for (var i = 0; i < a.length; i++) a[i] = Math.floor(Math.random() * 256);
    }
    return Array.prototype.map.call(a, function (b) {
      return ("0" + b.toString(16)).slice(-2);
    }).join("");
  }

  function saveSession(session) {
    if (session) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  }

  function readSession() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    } catch (e) {
      return null;
    }
  }

  /* ---------- cloud mode helpers (worker) ---------- */

  function apiBase() {
    return String(cfg.apiUrl || "").trim().replace(/\/+$/, "");
  }

  function api(path, options) {
    options = options || {};
    var headers = { "Content-Type": "application/json" };
    if (options.token) headers.Authorization = "Bearer " + options.token;
    return fetch(apiBase() + path, {
      method: options.method || "GET",
      headers: headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        return { status: res.status, data: data };
      });
    });
  }

  function saveCloudSession(token, user) {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    if (user) {
      localStorage.setItem(USER_KEY, JSON.stringify({ name: user.name, email: user.email }));
    }
  }

  function clearCloudSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }

  function readToken() {
    return localStorage.getItem(TOKEN_KEY) || "";
  }

  function readCloudUser() {
    try {
      var user = JSON.parse(localStorage.getItem(USER_KEY) || "null");
      if (!user || !user.email) return null;
      return { name: user.name || nameFromEmail(user.email), email: user.email };
    } catch (e) {
      return null;
    }
  }

  function cloudSignUp(name, email, password) {
    return api("/auth/signup", {
      method: "POST",
      body: { name: name, email: email, password: password }
    }).then(function (res) {
      if (res.status === 201 && res.data.token && res.data.user) {
        var user = { name: res.data.user.name, email: res.data.user.email };
        saveCloudSession(res.data.token, user);
        return { ok: true, user: user };
      }
      if (res.status === 409) {
        return { ok: false, message: res.data.message || "That email is already used. Try logging in." };
      }
      if (res.status === 400) {
        return { ok: false, message: res.data.message || "Please check your details." };
      }
      return { ok: false, message: "We could not make the account. Please try again." };
    }).catch(function () {
      return { ok: false, message: OFFLINE_MESSAGE };
    });
  }

  function cloudLogIn(email, password) {
    return api("/auth/login", {
      method: "POST",
      body: { email: email, password: password }
    }).then(function (res) {
      if (res.status === 200 && res.data.token && res.data.user) {
        var user = { name: res.data.user.name, email: res.data.user.email };
        saveCloudSession(res.data.token, user);
        return { ok: true, user: user };
      }
      if (res.status === 401) {
        return { ok: false, message: res.data.message || WRONG_MESSAGE };
      }
      if (res.status === 400) {
        return { ok: false, message: res.data.message || "Please check your details." };
      }
      return { ok: false, message: "We could not log you in. Please try again." };
    }).catch(function () {
      return { ok: false, message: OFFLINE_MESSAGE };
    });
  }

  function cloudLogOut() {
    var token = readToken();
    clearCloudSession();
    if (!token) return Promise.resolve({ ok: true });
    return api("/auth/logout", { method: "POST", token: token }).then(function () {
      return { ok: true };
    }).catch(function () {
      return { ok: true };
    });
  }

  function cloudRefresh() {
    var token = readToken();
    if (!token) {
      clearCloudSession();
      return Promise.resolve(null);
    }
    return api("/auth/user", { token: token }).then(function (res) {
      if (res.status === 401) {
        clearCloudSession();
        return null;
      }
      if (res.status >= 400 || !res.data.user) {
        return readCloudUser();
      }
      var user = { name: res.data.user.name, email: res.data.user.email };
      saveCloudSession(token, user);
      return user;
    }).catch(function () {
      /* No internet or the server is down: keep the saved user. */
      return readCloudUser();
    });
  }

  /* ---------- progress helpers (worker only) ---------- */

  function cloudGetProgress() {
    var token = readToken();
    if (!token) return Promise.resolve({ ok: false, notSignedIn: true });
    return api("/progress", { token: token }).then(function (res) {
      if (res.status === 401) {
        clearCloudSession();
        return { ok: false, notSignedIn: true };
      }
      if (res.status !== 200 || !res.data || !Array.isArray(res.data.progress)) {
        return { ok: false, error: "server" };
      }
      return { ok: true, progress: res.data.progress };
    }).catch(function () {
      return { ok: false, offline: true };
    });
  }

  function cloudSaveProgress(key, value) {
    var token = readToken();
    if (!token) return Promise.resolve({ ok: false, notSignedIn: true });
    return api("/progress", {
      method: "PUT",
      token: token,
      body: { key: String(key), value: String(value) }
    }).then(function (res) {
      if (res.status === 200 && res.data && res.data.ok) return { ok: true };
      if (res.status === 401) {
        clearCloudSession();
        return { ok: false, notSignedIn: true };
      }
      return { ok: false, error: "server" };
    }).catch(function () {
      return { ok: false, offline: true };
    });
  }

  function getProgress() {
    if (!cloud) return Promise.resolve({ ok: false, localMode: true });
    return cloudGetProgress();
  }

  function saveProgress(key, value) {
    if (!cloud) return Promise.resolve({ ok: false, localMode: true });
    return cloudSaveProgress(key, value);
  }

  /* ---------- public API ---------- */

  function signUp(input) {
    input = input || {};
    var name = cleanName(input.name);
    var email = cleanEmail(input.email);
    var password = String(input.password || "");

    if (cloud) {
      if (name.length < 1) {
        return Promise.resolve({ ok: false, message: "Please type your name." });
      }
      if (name.length > 40) {
        return Promise.resolve({ ok: false, message: "Use 40 characters or less for the name." });
      }
      if (!EMAIL_RE.test(email)) {
        return Promise.resolve({ ok: false, message: "Please type a valid email address." });
      }
      if (password.length < 8) {
        return Promise.resolve({ ok: false, message: "Use at least 8 characters for the password." });
      }
      if (password.length > 100) {
        return Promise.resolve({ ok: false, message: "Use 100 characters or less for the password." });
      }
      return cloudSignUp(name, email, password);
    }

    if (name.length < 2) {
      return Promise.resolve({ ok: false, message: "Please type your name." });
    }
    if (!EMAIL_RE.test(email)) {
      return Promise.resolve({ ok: false, message: "Please type a valid email address." });
    }
    if (password.length < 6) {
      return Promise.resolve({ ok: false, message: "Use at least 6 characters for the password." });
    }

    var users = readUsers();
    if (users[email]) {
      return Promise.resolve({ ok: false, message: "This email already has an account. Please log in." });
    }
    var salt = makeSalt();
    users[email] = { name: name, salt: salt, hash: hashText(salt + password) };
    saveUsers(users);
    var localUser = { name: name, email: email };
    saveSession({ token: "local", user: localUser });
    return Promise.resolve({ ok: true, user: localUser, local: true });
  }

  function logIn(input) {
    input = input || {};
    var email = cleanEmail(input.email);
    var password = String(input.password || "");

    if (cloud) {
      if (!EMAIL_RE.test(email)) {
        return Promise.resolve({ ok: false, message: "Please type a valid email address." });
      }
      if (!password) {
        return Promise.resolve({ ok: false, message: "Please type your password." });
      }
      if (password.length > 100) {
        return Promise.resolve({ ok: false, message: WRONG_MESSAGE });
      }
      return cloudLogIn(email, password);
    }

    if (!EMAIL_RE.test(email)) {
      return Promise.resolve({ ok: false, message: "Please type a valid email address." });
    }
    if (!password) {
      return Promise.resolve({ ok: false, message: "Please type your password." });
    }

    var users = readUsers();
    var record = users[email];
    if (!record || record.hash !== hashText(record.salt + password)) {
      return Promise.resolve({ ok: false, message: "Email or password is not correct." });
    }
    var localUser = { name: record.name, email: email };
    saveSession({ token: "local", user: localUser });
    return Promise.resolve({ ok: true, user: localUser, local: true });
  }

  function logOut() {
    if (cloud) return cloudLogOut();
    saveSession(null);
    return Promise.resolve({ ok: true });
  }

  function currentUser() {
    if (cloud) return readCloudUser();
    var session = readSession();
    return session && session.user ? session.user : null;
  }

  /* Check a saved cloud session. Local sessions need no check. */
  function refresh() {
    if (!cloud) return Promise.resolve(currentUser());
    return cloudRefresh();
  }

  function guard() {
    return refresh().then(function (user) {
      if (!user) {
        location.replace("login.html");
        return Promise.reject(new Error("no user"));
      }
      return user;
    });
  }

  window.GroundUp = {
    mode: cloud ? "cloud" : "local",
    signUp: signUp,
    logIn: logIn,
    logOut: logOut,
    currentUser: currentUser,
    refresh: refresh,
    guard: guard,
    getProgress: getProgress,
    saveProgress: saveProgress
  };
})();
