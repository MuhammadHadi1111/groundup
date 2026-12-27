/*
 * Lessons list page: builds one card for each lesson from
 * assets/js/lessons-data.js and shows a Done mark for finished lessons.
 * All text goes in with textContent, never innerHTML.
 */
(function () {
  "use strict";

  function byId(id) {
    return document.getElementById(id);
  }

  function renderList(done) {
    var list = byId("lesson-list");
    if (!list) return;
    var lessons = window.GROUNDUP_LESSONS || [];
    list.textContent = "";

    lessons.forEach(function (lesson) {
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

  function onReady() {
    var lessons = window.GROUNDUP_LESSONS || [];
    renderList({});

    if (!lessons.length) {
      var empty = byId("lesson-empty");
      if (empty) empty.hidden = false;
      return;
    }

    if (!window.GroundUpProgress) return;

    GroundUpProgress.load().then(function (state) {
      renderList(state.done || {});
      if (state.hint) showHint();
    }).catch(function () {});
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", onReady);
  } else {
    onReady();
  }
})();
