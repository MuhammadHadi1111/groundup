/* Lessons chooser: two big cards, Hardware and Software,
   each with a done count, linking to its track page.
   An Editor card follows them, linking to editor.html. */
(function () {
  "use strict";

  function byId(id) {
    return document.getElementById(id);
  }

  function renderCards(done) {
    var wrap = byId("track-cards");
    if (!wrap) return;
    wrap.textContent = "";

    (window.GROUNDUP_TRACKS || []).forEach(function (track) {
      var count = 0;
      (track.lessons || []).forEach(function (lesson) {
        if (done && done[lesson.id]) count += 1;
      });

      var li = document.createElement("li");
      li.className = "card";

      var link = document.createElement("a");
      link.className = "card-link";
      link.href = track.id + ".html";

      var head = document.createElement("div");
      head.className = "card-head";

      var h2 = document.createElement("h2");
      h2.textContent = track.name;

      var tag = document.createElement("span");
      tag.className = "tag";
      tag.textContent = count + " of " + (track.lessons || []).length + " done";

      head.appendChild(h2);
      head.appendChild(tag);

      var p = document.createElement("p");
      p.textContent = track.description;

      link.appendChild(head);
      link.appendChild(p);
      li.appendChild(link);
      wrap.appendChild(li);
    });

    var editorLi = document.createElement("li");
    editorLi.className = "card";

    var editorLink = document.createElement("a");
    editorLink.className = "card-link";
    editorLink.href = "editor.html";

    var editorHead = document.createElement("div");
    editorHead.className = "card-head";

    var editorTitle = document.createElement("h2");
    editorTitle.textContent = "Editor";

    var editorTag = document.createElement("span");
    editorTag.className = "tag";
    editorTag.textContent = "Open";

    editorHead.appendChild(editorTitle);
    editorHead.appendChild(editorTag);

    var editorText = document.createElement("p");
    editorText.textContent = "Write HTML, CSS and JavaScript. Run it and see the result.";

    editorLink.appendChild(editorHead);
    editorLink.appendChild(editorText);
    editorLi.appendChild(editorLink);
    wrap.appendChild(editorLi);
  }

  function showHint() {
    var hint = byId("progress-hint");
    if (hint) hint.hidden = false;
  }

  function onReady() {
    renderCards({});

    if (!window.GroundUpProgress) return;

    GroundUpProgress.load().then(function (state) {
      renderCards((state && state.done) || {});
      if (state && state.hint) showHint();
    }).catch(function () {});
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", onReady);
  } else {
    onReady();
  }
})();