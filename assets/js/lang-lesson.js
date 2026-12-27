/* Language lesson page: lang-lesson.html?l=<id> */
(function () {
  "use strict";

  function byId(id) {
    return document.getElementById(id);
  }

  function lessonIdFromAddress() {
    try {
      if (typeof window === "undefined" || !window.location) return "";
      return new URLSearchParams(window.location.search).get("l") || "";
    } catch (e) {
      return "";
    }
  }

  function findLesson(id) {
    var flat = window.GROUNDUP_LANGUAGE_LESSONS || [];
    for (var i = 0; i < flat.length; i++) {
      if (flat[i].id === id) return flat[i];
    }
    return null;
  }

  function findLanguage(id) {
    var langs = window.GROUNDUP_LANGUAGES || [];
    for (var i = 0; i < langs.length; i++) {
      if (langs[i].id === id) return langs[i];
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
      pre.className = "code-box";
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
    if (typeof document === "undefined") return;
    var id = lessonIdFromAddress();
    if (!id) {
      window.location.replace("software.html");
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

    var lesson = found;
    var lang = findLanguage(found.language);

    document.title = lesson.title + " - GroundUp";

    var langTag = byId("lesson-language");
    if (langTag) langTag.textContent = lang ? lang.name : found.languageName;

    var stageTag = byId("lesson-stage");
    if (stageTag) stageTag.textContent = lesson.stage;

    var backLink = document.querySelector(".back-link");
    if (backLink && lang) {
      backLink.href = "language.html?lang=" + encodeURIComponent(lang.id);
      backLink.textContent = "\u2190 " + lang.name;
    }

    var headLink = document.querySelector(".head-link");
    if (headLink) {
      headLink.href = "software.html";
      headLink.textContent = "Software";
    }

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
    var more = byId("more-lessons");
    var nextReady = null;
    if (lang) {
      var lessons = lang.lessons || [];
      var currentIndex = -1;
      for (var i = 0; i < lessons.length; i++) {
        if (lessons[i].id === lesson.id) currentIndex = i;
      }
      for (var j = currentIndex + 1; j < lessons.length; j++) {
        if (lessons[j].ready) {
          nextReady = lessons[j];
          break;
        }
      }
    }

    if (nextReady && nextLink) {
      nextLink.href = "lang-lesson.html?l=" + encodeURIComponent(nextReady.id);
      nextLink.textContent = "Next: " + nextReady.title + " \u2192";
      nextLink.hidden = false;
      if (more) more.hidden = true;
    } else {
      if (nextLink) nextLink.hidden = true;
      if (more) more.hidden = false;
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

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", onReady);
    } else {
      onReady();
    }
  }
})();
