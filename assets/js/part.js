/* One part page: part.html?p=<id> */
(function () {
  "use strict";

  function byId(id) {
    return document.getElementById(id);
  }

  function partIdFromAddress() {
    try {
      return new URLSearchParams(window.location.search).get("p") || "";
    } catch (e) {
      return "";
    }
  }

  function findPart(id) {
    var parts = window.GROUNDUP_PARTS || [];
    for (var i = 0; i < parts.length; i++) {
      if (parts[i].id === id) return parts[i];
    }
    return null;
  }

  function findLessonTitle(lessonId) {
    var lessons = window.GROUNDUP_LESSONS || [];
    for (var i = 0; i < lessons.length; i++) {
      if (lessons[i].id === lessonId) return lessons[i].title;
    }
    return lessonId;
  }

  function addTextSection(parent, heading, text) {
    var section = document.createElement("section");
    section.className = "part-section";
    var h = document.createElement("h2");
    h.textContent = heading;
    var p = document.createElement("p");
    p.textContent = text;
    section.appendChild(h);
    section.appendChild(p);
    parent.appendChild(section);
  }

  function addListSection(parent, heading, items) {
    var section = document.createElement("section");
    section.className = "part-section";
    var h = document.createElement("h2");
    h.textContent = heading;
    var ol = document.createElement("ol");
    ol.className = "part-steps";
    (items || []).forEach(function (text) {
      var li = document.createElement("li");
      li.textContent = text;
      ol.appendChild(li);
    });
    section.appendChild(h);
    section.appendChild(ol);
    parent.appendChild(section);
  }

  function onReady() {
    var id = partIdFromAddress();
    var body = byId("part-body");
    var missing = byId("part-missing");

    if (!id) {
      if (body) body.hidden = true;
      if (missing) missing.hidden = false;
      return;
    }

    var part = findPart(id);
    if (!part) {
      if (body) body.hidden = true;
      if (missing) missing.hidden = false;
      return;
    }

    document.title = part.name + " - GroundUp";

    var category = byId("part-category");
    if (category) category.textContent = part.category;

    var title = byId("part-title");
    if (title) title.textContent = part.name;

    var content = byId("part-content");
    if (content) {
      content.textContent = "";
      addTextSection(content, "What it is", part.what);
      addListSection(content, "How it works", part.how);
      addListSection(content, "How to use", part.use);
      addTextSection(content, "Used in", part.usedIn);
      addTextSection(content, "Tip", part.tip);

      if (part.lesson) {
        var section = document.createElement("section");
        section.className = "part-section";
        var h = document.createElement("h2");
        h.textContent = "Lesson";
        var p = document.createElement("p");
        var a = document.createElement("a");
        a.href = "lesson.html?l=" + encodeURIComponent(part.lesson);
        a.textContent = "Lesson: " + findLessonTitle(part.lesson);
        p.appendChild(a);
        section.appendChild(h);
        section.appendChild(p);
        content.appendChild(section);
      }
    }

    var helpers = window.GroundUpParts || window.GROUNDUP_PARTS_HELPERS || {};
    var neigh = (typeof helpers.neighbors === "function") ? helpers.neighbors(part.id) : { prev: null, next: null };

    var prevLink = byId("prev-part");
    if (prevLink) {
      if (neigh && neigh.prev && neigh.prev !== part.id) {
        var prevPart = findPart(neigh.prev);
        prevLink.href = "part.html?p=" + encodeURIComponent(neigh.prev);
        prevLink.textContent = "Prev: " + (prevPart ? prevPart.name : neigh.prev);
        prevLink.hidden = false;
      } else {
        prevLink.hidden = true;
      }
    }

    var nextLink = byId("next-part");
    if (nextLink) {
      if (neigh && neigh.next && neigh.next !== part.id) {
        var nextPart = findPart(neigh.next);
        nextLink.href = "part.html?p=" + encodeURIComponent(neigh.next);
        nextLink.textContent = "Next: " + (nextPart ? nextPart.name : neigh.next);
        nextLink.hidden = false;
      } else {
        nextLink.hidden = true;
      }
    }

    if (body) body.hidden = false;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", onReady);
  } else {
    onReady();
  }
})();