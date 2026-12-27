/* Language chooser on software.html. */
(function () {
  "use strict";

  function byId(id) {
    return document.getElementById(id);
  }

  function webIds() {
    return ["html", "css", "javascript", "typescript", "sql", "php"];
  }

  function otherIds(all) {
    var web = webIds();
    return all.filter(function (id) { return web.indexOf(id) === -1; });
  }

  function makeCard(lang) {
    var li = document.createElement("li");
    li.className = "card";

    var link = document.createElement("a");
    link.className = "card-link";
    link.href = "language.html?lang=" + encodeURIComponent(lang.id);

    var head = document.createElement("div");
    head.className = "card-head";

    var h2 = document.createElement("h2");
    h2.textContent = lang.name;

    var tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = (lang.lessons || []).length + " lessons";

    head.appendChild(h2);
    head.appendChild(tag);

    var p1 = document.createElement("p");
    p1.textContent = lang.what;

    var p2 = document.createElement("p");
    p2.textContent = lang.usedFor;

    link.appendChild(head);
    link.appendChild(p1);
    link.appendChild(p2);
    li.appendChild(link);
    return li;
  }

  function renderGroup(title, ids, langsById) {
    var section = document.createElement("section");
    var heading = document.createElement("p");
    heading.className = "section-title";
    heading.textContent = title;
    section.appendChild(heading);

    var list = document.createElement("ul");
    list.className = "cards";
    ids.forEach(function (id) {
      var lang = langsById[id];
      if (lang) list.appendChild(makeCard(lang));
    });
    section.appendChild(list);
    return section;
  }

  function onReady() {
    var wrap = byId("languages-groups");
    if (!wrap) return;
    var langs = window.GROUNDUP_LANGUAGES || [];
    var byIdMap = {};
    langs.forEach(function (lang) { byIdMap[lang.id] = lang; });

    wrap.textContent = "";
    var ids = langs.map(function (lang) { return lang.id; });
    wrap.appendChild(renderGroup("Web and markup", webIds(), byIdMap));
    wrap.appendChild(renderGroup("General purpose", otherIds(ids), byIdMap));

    var count = byId("languages-count");
    if (count) count.textContent = langs.length + " languages";
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", onReady);
    } else {
      onReady();
    }
  }
})();
