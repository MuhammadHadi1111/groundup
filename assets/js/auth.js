/*
 * GroundUp accounts.
 *
 * Two modes, same calls:
 *   cloud  - real accounts with Supabase (when config.js has a URL and key)
 *   local  - accounts saved in this browser only (when config is empty)
 *
 * Calls:
 *   GroundUp.signUp({ name, email, password })
 *   GroundUp.logIn({ email, password })
 *   GroundUp.logOut()
 *   GroundUp.currentUser()
 *   GroundUp.guard()      // sends a visitor to login.html when not logged in
 *
 * Every call returns a Promise with { ok, user, message }.
 */
(function () {
  "use strict";

  var cfg = window.GROUNDUP_CONFIG || {};
  var cloud = !!(cfg.supabaseUrl && cfg.supabaseKey);
  var SESSION_KEY = "groundup.session";
  var USERS_KEY = "groundup.local.users";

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

  function cleanEmail(email) {
    return String(email || "").trim().toLowerCase();
  }

  function cleanName(name) {
    return String(name || "").trim().replace(/\s+/g, " ");
  }

  function nameFromEmail(email) {
    return cleanEmail(email).split("@")[0] || "friend";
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

  /* ---------- session ---------- */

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

  /* ---------- cloud mode helpers ---------- */

  function api(path, options) {
    options = options || {};
    var headers = {
      "apikey": cfg.supabaseKey,
      "Content-Type": "application/json"
    };
    if (options.token) headers.Authorization = "Bearer " + options.token;
    return fetch(cfg.supabaseUrl.replace(/\/$/, "") + path, {
      method: options.method || "GET",
      headers: headers,
      body: options.body ? JSON.stringify(options.body) : undefined
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        return { status: res.status, data: data };
      });
    });
  }

  function toUser(raw) {
    return {
      name: (raw.user_metadata && raw.user_metadata.name) || nameFromEmail(raw.email),
      email: raw.email
    };
  }

  /* ---------- public API ---------- */

  function signUp(input) {
    var name = cleanName(input.name);
    var email = cleanEmail(input.email);
    var password = String(input.password || "");

    if (name.length < 2) {
      return Promise.resolve({ ok: false, message: "Please type your name." });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Promise.resolve({ ok: false, message: "Please type a valid email address." });
    }
    if (password.length < 6) {
      return Promise.resolve({ ok: false, message: "Use at least 6 characters for the password." });
    }

    if (cloud) {
      return api("/auth/v1/signup", {
        method: "POST",
        body: { email: email, password: password, data: { name: name } }
      }).then(function (res) {
        if (res.status >= 400) {
          var msg = res.data.msg || res.data.error_description || res.data.message || "";
          if (/already/i.test(msg)) {
            return { ok: false, message: "This email already has an account. Please log in." };
          }
          return { ok: false, message: "We could not make the account. Please try again." };
        }
        if (!res.data.access_token) {
          return {
            ok: false,
            needsConfirm: true,
            message: "Account made. Open the email we sent, confirm it, then log in."
          };
        }
        var user = toUser(res.data.user);
        saveSession({ token: res.data.access_token, user: user });
        return { ok: true, user: user };
      }).catch(function () {
        return { ok: false, message: "No connection. Please try again." };
      });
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
    var email = cleanEmail(input.email);
    var password = String(input.password || "");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Promise.resolve({ ok: false, message: "Please type a valid email address." });
    }
    if (!password) {
      return Promise.resolve({ ok: false, message: "Please type your password." });
    }

    if (cloud) {
      return api("/auth/v1/token?grant_type=password", {
        method: "POST",
        body: { email: email, password: password }
      }).then(function (res) {
        if (res.status >= 400 || !res.data.access_token) {
          return { ok: false, message: "Email or password is not correct." };
        }
        var user = toUser(res.data.user);
        saveSession({ token: res.data.access_token, user: user });
        return { ok: true, user: user };
      }).catch(function () {
        return { ok: false, message: "No connection. Please try again." };
      });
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
    var session = readSession();
    saveSession(null);
    if (cloud && session && session.token && session.token !== "local") {
      api("/auth/v1/logout", { method: "POST", token: session.token }).catch(function () {});
    }
    return Promise.resolve({ ok: true });
  }

  function currentUser() {
    var session = readSession();
    return session && session.user ? session.user : null;
  }

  /* Check a saved cloud session on page load. Local sessions need no check. */
  function refresh() {
    var session = readSession();
    if (!cloud || !session || !session.token || session.token === "local") {
      return Promise.resolve(currentUser());
    }
    return api("/auth/v1/user", { token: session.token }).then(function (res) {
      if (res.status >= 400) {
        saveSession(null);
        return null;
      }
      var user = toUser(res.data);
      saveSession({ token: session.token, user: user });
      return user;
    }).catch(function () {
      return currentUser();
    });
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
    guard: guard
  };
})();
