/*
 * One lesson page: lesson.html?l=<id>
 * Shows the lesson text, the Try it line, three quick check questions
 * and the Mark as done button. All text goes in with textContent.
 */
(function () {
  "use strict";

  function byId(id) {
    return document.getElementById(id);
  }

  function lessonIdFromAddress() {
    try {
      return new URLSearchParams(window.location.search).get("l") || "";
    } catch (e) {
      return "";
    }
  }

  function findLesson(id) {
    var tracks = window.GROUNDUP_TRACKS || [];
    for (var t = 0; t < tracks.length; t++) {
      var lessons = tracks[t].lessons || [];
      for (var i = 0; i < lessons.length; i++) {
        if (lessons[i].id === id) {
          var next = (i + 1 < lessons.length) ? lessons[i + 1] : null;
          return { lesson: lessons[i], next: next, track: tracks[t], isLast: i === lessons.length - 1 };
        }
      }
    }
    var flat = window.GROUNDUP_LESSONS || [];
    for (var j = 0; j < flat.length; j++) {
      if (flat[j].id === id) {
        return { lesson: flat[j], next: null, track: null, isLast: true };
      }
    }
    return null;
  }

  function addBlock(parent, block) {
    if (!block) return;
    if (typeof block.p === "string") {
      var p = document.createElement("p");
      p.textContent = block.p;
      parent.appendChild(p);
      return;
    }
    if (Array.isArray(block.list)) {
      var ul = document.createElement("ul");
      block.list.forEach(function (text) {
        var li = document.createElement("li");
        li.textContent = text;
        ul.appendChild(li);
      });
      parent.appendChild(ul);
      return;
    }
    if (typeof block.code === "string") {
      var pre = document.createElement("pre");
      var code = document.createElement("code");
      code.textContent = block.code;
      pre.appendChild(code);
      parent.appendChild(pre);
    }
  }

  function renderChecks(questions) {
    var list = byId("lesson-checks");
    if (!list) return;
    list.textContent = "";

    (questions || []).forEach(function (item, index) {
      var li = document.createElement("li");
      li.className = "check-item";

      var q = document.createElement("p");
      q.className = "check-q";
      q.textContent = (index + 1) + ". " + item.q;

      var answer = document.createElement("p");
      answer.className = "check-a";
      answer.id = "check-answer-" + index;
      answer.textContent = item.a;
      answer.hidden = true;

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-quiet check-btn";
      btn.textContent = "Show answer";
      btn.setAttribute("aria-expanded", "false");
      btn.setAttribute("aria-controls", answer.id);
      btn.addEventListener("click", function () {
        var show = answer.hidden;
        answer.hidden = !show;
        btn.textContent = show ? "Hide answer" : "Show answer";
        btn.setAttribute("aria-expanded", show ? "true" : "false");
      });

      li.appendChild(q);
      li.appendChild(btn);
      li.appendChild(answer);
      list.appendChild(li);
    });
  }

  function showHint() {
    var hint = byId("progress-hint");
    if (hint) hint.hidden = false;
  }

  function setDoneUi() {
    var button = byId("mark-done");
    var note = byId("done-note");
    if (button) {
      button.textContent = "Done";
      button.disabled = true;
    }
    if (note) note.hidden = false;
  }

  function onReady() {
    var id = lessonIdFromAddress();
    if (!id) {
      location.replace("lessons.html");
      return;
    }

    var body = byId("lesson-body");
    var missing = byId("lesson-missing");
    var found = findLesson(id);

    if (!found) {
      if (body) body.hidden = true;
      if (missing) missing.hidden = false;
      return;
    }

    var lesson = found.lesson;
    document.title = lesson.title + " - GroundUp";

    var trackEl = byId("lesson-track");
    if (trackEl && found.track) trackEl.textContent = found.track.name;

    var backLink = document.querySelector(".back-link");
    if (backLink && found.track) backLink.href = found.track.id + ".html";

    byId("lesson-number").textContent = "Lesson " + lesson.number;
    byId("lesson-title").textContent = lesson.title;
    byId("lesson-summary").textContent = lesson.summary;

    var content = byId("lesson-content");
    content.textContent = "";
    (lesson.content || []).forEach(function (block) {
      addBlock(content, block);
    });

    byId("lesson-try").textContent = lesson.tryIt || "";
    renderChecks(lesson.questions);

    var nextLink = byId("next-lesson");
    if (nextLink) {
      if (found.next) {
        nextLink.href = "lesson.html?l=" + encodeURIComponent(found.next.id);
        nextLink.textContent = "Next: " + found.next.title + " \u2192";
        nextLink.hidden = false;
      } else if (found.track) {
        var otherId = found.track.id === "hardware" ? "software" : "hardware";
        var otherName = found.track.id === "hardware" ? "Software" : "Hardware";
        nextLink.href = otherId + ".html";
        nextLink.textContent = "Next: " + otherName + " lessons \u2192";
        nextLink.hidden = false;
      }
    }

    if (body) body.hidden = false;

    var button = byId("mark-done");
    if (button) {
      button.addEventListener("click", function () {
        if (!window.GroundUpProgress) return;
        button.disabled = true;
        button.textContent = "Saving...";
        GroundUpProgress.markDone(lesson.id).then(function (res) {
          setDoneUi();
          if (res && res.hint) showHint();
        }).catch(function () {
          button.disabled = false;
          button.textContent = "Mark as done";
        });
      });
    }

    if (window.GroundUpProgress) {
      GroundUpProgress.load().then(function (state) {
        if (state.done && state.done[lesson.id]) setDoneUi();
        if (state.hint) showHint();
      }).catch(function () {});
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", onReady);
  } else {
    onReady();
  }
})();