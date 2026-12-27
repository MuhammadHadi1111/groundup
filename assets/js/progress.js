/*
 * Lesson progress for GroundUp.
 *
 * - Signed in with real accounts: saved in the worker (PUT /progress)
 *   with the key "lesson-<id>" and the value "done".
 * - Signed out, offline or local mode: saved on this device in
 *   localStorage under "groundup_done_local".
 *
 * Calls:
 *   GroundUpProgress.load()            -> Promise<{ done, hint }>
 *   GroundUpProgress.markDone(id)      -> Promise<{ ok, savedToAccount, hint }>
 *
 * "done" is an object like { l1: true }. "hint" is true when progress
 * stays on this device only, so the page can show the log in line.
 */
(function () {
  "use strict";

  var LOCAL_KEY = "groundup_done_local";
  var PREFIX = "lesson-";

  function readLocal() {
    try {
      var value = JSON.parse(localStorage.getItem(LOCAL_KEY) || "{}");
      if (!value || typeof value !== "object" || Array.isArray(value)) return {};
      return value;
    } catch (e) {
      return {};
    }
  }

  function writeLocal(done) {
    try {
      localStorage.setItem(LOCAL_KEY, JSON.stringify(done));
    } catch (e) {}
  }

  function cloudMode() {
    return !!(window.GroundUp && GroundUp.mode === "cloud");
  }

  function hasAccount() {
    return !!(cloudMode() && GroundUp.currentUser() && GroundUp.getProgress && GroundUp.saveProgress);
  }

  function load() {
    var local = readLocal();

    if (!hasAccount()) {
      return Promise.resolve({ done: local, hint: cloudMode() });
    }

    return GroundUp.getProgress().then(function (res) {
      if (!res || !res.ok) {
        return { done: local, hint: true };
      }

      var done = {};
      var pending = [];

      res.progress.forEach(function (row) {
        if (!row || typeof row.key !== "string" || row.value !== "done") return;
        if (row.key.indexOf(PREFIX) !== 0) return;
        var id = row.key.slice(PREFIX.length);
        if (id) done[id] = true;
      });

      Object.keys(local).forEach(function (id) {
        if (!local[id]) return;
        if (!done[id]) pending.push(id);
        done[id] = true;
      });

      /* Marks made on this device while signed out or offline go to the account. */
      var jobs = pending.map(function (id) {
        return GroundUp.saveProgress(PREFIX + id, "done").catch(function () {
          return null;
        });
      });

      return Promise.all(jobs).then(function () {
        return { done: done, hint: false };
      });
    }).catch(function () {
      return { done: local, hint: true };
    });
  }

  function markDone(id) {
    var local = readLocal();
    local[id] = true;
    writeLocal(local);

    if (!hasAccount()) {
      return Promise.resolve({ ok: true, savedToAccount: false, hint: cloudMode() });
    }

    return GroundUp.saveProgress(PREFIX + id, "done").then(function (res) {
      var saved = !!(res && res.ok);
      return { ok: true, savedToAccount: saved, hint: !saved };
    }).catch(function () {
      return { ok: true, savedToAccount: false, hint: true };
    });
  }

  window.GroundUpProgress = {
    LOCAL_KEY: LOCAL_KEY,
    load: load,
    markDone: markDone
  };
})();
