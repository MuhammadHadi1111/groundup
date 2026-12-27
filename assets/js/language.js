/* Language page: language.html?lang=<id> */
(function () {
  "use strict";

  function byId(id) {
    return document.getElementById(id);
  }

  function langIdFromAddress() {
    try {
      if (typeof window === "undefined" || !window.location) return "";
      return new URLSearchParams(window.location.search).get("lang") || "";
    } catch (e) {
      return "";
    }
  }

  function findLanguage(id) {
    var langs = window.GROUNDUP_LANGUAGES || [];
    for (var i = 0; i < langs.length; i++) {
      if (langs[i].id === id) return langs[i];
    }
    return null;
  }

  function showHint() {
    var hint = byId("progress-hint");
    if (hint) hint.hidden = false;
  }

  function render(lang, done) {
    var map = byId("course-map");
    if (map) map.textContent = "";

    var count = 0;
    (lang.lessons || []).forEach(function (lesson) {
      if (done && done[lesson.id]) count += 1;
    });
    var progress = byId("language-progress");
    if (progress) progress.textContent = count + " of " + (lang.lessons || []).length + " done";

    var firstNotReadyStage = null;
    (lang.lessons || []).forEach(function (lesson) {
      if (!lesson.ready && firstNotReadyStage === null) firstNotReadyStage = lesson.stage;
    });

    var stages = ["Basics", "Core", "Advanced"];
    stages.forEach(function (stage) {
      var stageLessons = (lang.lessons || []).filter(function (lesson) {
        return lesson.stage === stage;
      });
      if (!stageLessons.length) return;

      if (map) {
        var heading = document.createElement("h2");
        heading.className = "section-title";
        heading.textContent = stage;
        map.appendChild(heading);

        var list = document.createElement("ol");
        list.className = "lesson-list";

        stageLessons.forEach(function (lesson) {
          var item = document.createElement("li");

          if (lesson.ready) {
            var link = document.createElement("a");
            link.className = "lesson-card" + (done && done[lesson.id] ? " is-done" : "");
            link.href = "lang-lesson.html?l=" + encodeURIComponent(lesson.id);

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

            var status = document.createElement("span");
            status.className = "lesson-status";
            status.textContent = (done && done[lesson.id]) ? "Done" : "Read";

            link.appendChild(num);
            link.appendChild(info);
            link.appendChild(status);
            item.appendChild(link);
          } else {
            var card = document.createElement("div");
            card.className = "lesson-card is-soon";

            var num2 = document.createElement("div");
            num2.className = "lesson-num";
            num2.setAttribute("aria-hidden", "true");
            num2.textContent = String(lesson.number);

            var info2 = document.createElement("div");
            info2.className = "lesson-info";

            var title2 = document.createElement("h2");
            title2.textContent = lesson.title;

            var summary2 = document.createElement("p");
            summary2.textContent = lesson.summary;

            info2.appendChild(title2);
            info2.appendChild(summary2);

            var status2 = document.createElement("span");
            status2.className = "lesson-status";
            status2.textContent = "Soon";

            card.appendChild(num2);
            card.appendChild(info2);
            card.appendChild(status2);
            item.appendChild(card);
          }

          list.appendChild(item);
        });

        map.appendChild(list);

        if (stage === firstNotReadyStage) {
          var more = document.createElement("p");
          more.className = "page-sub more-line";
          more.textContent = "More lessons are coming for this language.";
          map.appendChild(more);
        }
      }
    });
  }

  function onReady() {
    if (typeof document === "undefined") return;
    var id = langIdFromAddress();
    var body = byId("language-body");
    var missing = byId("language-missing");
    var lang = findLanguage(id);

    if (!lang) {
      if (body) body.hidden = true;
      if (missing) missing.hidden = false;
      return;
    }

    document.title = lang.name + " - GroundUp";

    var nameEl = byId("language-name");
    if (nameEl) nameEl.textContent = lang.name;
    var whatEl = byId("language-what");
    if (whatEl) whatEl.textContent = lang.what;
    var usedEl = byId("language-used");
    if (usedEl) usedEl.textContent = lang.usedFor;

    var backLink = document.querySelector(".back-link");
    if (backLink) {
      backLink.href = "software.html";
      backLink.textContent = "\u2190 Software";
    }

    var headLink = document.querySelector(".head-link");
    if (headLink) {
      headLink.href = "software.html";
      headLink.textContent = "Software";
    }

    if (!window.GroundUpProgress) {
      render(lang, {});
      return;
    }

    GroundUpProgress.load().then(function (state) {
      render(lang, (state && state.done) || {});
      if (state && state.hint) showHint();
    }).catch(function () {
      render(lang, {});
    });
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", onReady);
    } else {
      onReady();
    }
  }
})();
