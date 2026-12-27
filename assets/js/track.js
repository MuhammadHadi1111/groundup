/* Track page: hardware.html or software.html.
   Shows one track: name, one-line description, progress count,
   the lesson cards in order, and a next-lesson hint. */
(function () {
  "use strict";

  function byId(id) {
    return document.getElementById(id);
  }

  function trackIdFromPage() {
    if (document.body && document.body.getAttribute) {
      return document.body.getAttribute("data-track") || "";
    }
    return "";
  }

  function findTrack(id) {
    var tracks = (window.GROUNDUP_TRACKS || []);
    for (var i = 0; i < tracks.length; i++) {
      if (tracks[i].id === id) return tracks[i];
    }
    return null;
  }

  function renderList(track, done) {
    var list = byId("lesson-list");
    if (!list) return;
    list.textContent = "";

    (track.lessons || []).forEach(function (lesson) {
      var item = document.createElement("li");

      var link = document.createElement("a");
      link.className = "lesson-card" + (done && done[lesson.id] ? " is-done" : "");
      link.href = "lesson.html?l=" + encodeURIComponent(lesson.id);

      var num = document.createElement("div");
      num.className = "lesson-num";
      num.setAttribute("aria-hidden", "true");
      num.textContent = String(lesson.number);

      var info = document.createElement("div");
      info.className = "lesson-info";

      var title = document.createElement("h2");
      title.textContent = lesson.title;

      var summary = document.createElement("p");
      summary.textContent = lesson.summary;

      info.appendChild(title);
      info.appendChild(summary);
      link.appendChild(num);
      link.appendChild(info);

      if (done && done[lesson.id]) {
        var status = document.createElement("span");
        status.className = "lesson-status";
        status.textContent = "Done";
        link.appendChild(status);
      }

      item.appendChild(link);
      list.appendChild(item);
    });
  }

  function showHint() {
    var hint = byId("progress-hint");
    if (hint) hint.hidden = false;
  }

  function renderNextHint(track, done) {
    var hint = byId("next-hint");
    if (!hint) return;
    var next = null;
    (track.lessons || []).forEach(function (lesson) {
      if (!next && !(done && done[lesson.id])) next = lesson;
    });
    if (!next && (track.lessons || []).length) {
      next = track.lessons[0];
    }
    if (!next) {
      hint.hidden = true;
      return;
    }
    hint.textContent = "";
    var a = document.createElement("a");
    a.href = "lesson.html?l=" + encodeURIComponent(next.id);
    a.textContent = "Next: " + next.title + " \u2192";
    hint.appendChild(a);
    hint.hidden = false;
  }

  function onReady() {
    var track = findTrack(trackIdFromPage());
    if (!track) {
      var missing = byId("track-missing");
      if (missing) missing.hidden = false;
      return;
    }

    document.title = track.name + " - GroundUp";

    var title = byId("track-title");
    if (title) title.textContent = track.name;

    var desc = byId("track-desc");
    if (desc) desc.textContent = track.description;

    var list = byId("lesson-list");
    if (list) renderList(track, {});

    if (!window.GroundUpProgress) return;

    GroundUpProgress.load().then(function (state) {
      var done = (state && state.done) || {};
      var count = 0;
      (track.lessons || []).forEach(function (lesson) {
        if (done[lesson.id]) count += 1;
      });
      var progress = byId("track-progress");
      if (progress) progress.textContent = count + " of " + (track.lessons || []).length + " done";
      renderList(track, done);
      renderNextHint(track, done);
      if (state && state.hint) showHint();
    }).catch(function () {});
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", onReady);
  } else {
    onReady();
  }
})();