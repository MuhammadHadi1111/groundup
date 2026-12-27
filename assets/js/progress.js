/* Lesson progress for GroundUp.

   - Signed in with real accounts: saved in the worker (PUT /progress)
     with the key "lesson-<id>" and the value "done".
   - Signed out, offline or local mode: saved on this device in
     localStorage under "groundup_done_local".

   Calls:
     GroundUpProgress.load()            -> Promise<{ done, hint }>
     GroundUpProgress.markDone(id)      -> Promise<{ ok, savedToAccount, hint }>
     GroundUpProgress.remapOldProgress(done) -> { ... } (pure)

   "done" is an object like { l1: true }. "hint" is true when progress
   stays on this device only, so the page can show the log in line.
*/
(function () {
  "use strict";

  var root = (typeof window !== "undefined") ? window : globalThis;

  var LOCAL_KEY = "groundup_done_local";
  var PREFIX = "lesson-";

  /* Old lesson ids that were renamed. Map old id to new id. */
  var OLD_TO_NEW = { l3: "s1", l4: "s2" };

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

  /* Pure: turn old keys (l3, l4 or lesson-l3, lesson-l4) into new ones. */
  function remapOldProgress(done) {
    var out = {};
    if (!done || typeof done !== "object" || Array.isArray(done)) return out;
    Object.keys(done).forEach(function (key) {
      if (!done[key]) return;
      var mapped = OLD_TO_NEW[key];
      if (key.indexOf(PREFIX) === 0) {
        var id = key.slice(PREFIX.length);
        var newId = OLD_TO_NEW[id];
        if (newId) {
          out[PREFIX + newId] = true;
          return;
        }
      }
      if (mapped) {
        out[mapped] = true;
        return;
      }
      out[key] = true;
    });
    return out;
  }

  function cloudMode() {
    return !!(root.GroundUp && root.GroundUp.mode === "cloud");
  }

  function hasAccount() {
    return !!(cloudMode() && root.GroundUp.currentUser() && root.GroundUp.getProgress && root.GroundUp.saveProgress);
  }

  function load() {
    var local = remapOldProgress(readLocal());
    writeLocal(local);

    if (!hasAccount()) {
      return Promise.resolve({ done: local, hint: cloudMode() });
    }

    return root.GroundUp.getProgress().then(function (res) {
      if (!res || !res.ok) {
        return { done: local, hint: true };
      }

      var done = {};
      var pending = [];

      (res.progress || []).forEach(function (row) {
        if (!row || typeof row.key !== "string" || row.value !== "done") return;
        if (row.key.indexOf(PREFIX) !== 0) return;
        var id = row.key.slice(PREFIX.length);
        var newId = OLD_TO_NEW[id] || id;
        if (!newId) return;
        if (!done[newId]) {
          done[newId] = true;
          /* Save the new key when an old key was found. */
          if (newId !== id) pending.push(newId);
        }
        /* Also save new keys found in local but not yet on the server. */
      });

      /* Merge device marks. */
      Object.keys(local).forEach(function (id) {
        if (!local[id]) return;
        var cleanId = id.indexOf(PREFIX) === 0 ? id.slice(PREFIX.length) : id;
        if (!cleanId) return;
        if (!done[cleanId]) pending.push(cleanId);
        done[cleanId] = true;
      });

      /* Remove duplicates from pending. */
      var seen = {};
      pending = pending.filter(function (id) {
        if (seen[id]) return false;
        seen[id] = true;
        return true;
      });

      /* Do not re-save keys that already exist on the server. */
      pending = pending.filter(function (id) {
        return !(res.progress || []).some(function (row) {
          return row && row.key === PREFIX + id && row.value === "done";
        });
      });

      var jobs = pending.map(function (id) {
        return root.GroundUp.saveProgress(PREFIX + id, "done").catch(function () {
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
    writeLocal(remapOldProgress(local));

    if (!hasAccount()) {
      return Promise.resolve({ ok: true, savedToAccount: false, hint: cloudMode() });
    }

    return root.GroundUp.saveProgress(PREFIX + id, "done").then(function (res) {
      var saved = !!(res && res.ok);
      return { ok: true, savedToAccount: saved, hint: !saved };
    }).catch(function () {
      return { ok: true, savedToAccount: false, hint: true };
    });
  }

  root.GroundUpProgress = {
    LOCAL_KEY: LOCAL_KEY,
    load: load,
    markDone: markDone,
    remapOldProgress: remapOldProgress
  };
})();