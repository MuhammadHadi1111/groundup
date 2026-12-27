/* Parts library page: parts.html */
(function () {
  "use strict";

  function byId(id) {
    return document.getElementById(id);
  }

  function slug(text) {
    return String(text || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  function render() {
    var parts = (window.GROUNDUP_PARTS || []);
    var countEl = byId("parts-count");
    var container = byId("parts-groups");
    if (!container) return;

    var categories = [];
    var seen = {};
    parts.forEach(function (part) {
      if (!seen[part.category]) {
        seen[part.category] = true;
        categories.push(part.category);
      }
    });

    if (countEl) {
      countEl.textContent = parts.length + " parts in " + categories.length + " groups";
    }

    container.textContent = "";

    categories.forEach(function (category) {
      var section = document.createElement("section");
      section.className = "part-group";
      section.id = slug(category);

      var heading = document.createElement("h2");
      heading.textContent = category;
      section.appendChild(heading);

      var list = document.createElement("ul");
      list.className = "part-cards";

      parts.forEach(function (part) {
        if (part.category !== category) return;

        var item = document.createElement("li");
        item.className = "part-card";

        var link = document.createElement("a");
        link.className = "part-card-link";
        link.href = "part.html?p=" + encodeURIComponent(part.id);

        var title = document.createElement("h3");
        title.textContent = part.name;

        var line = document.createElement("p");
        line.textContent = part.what;

        var read = document.createElement("span");
        read.className = "part-read";
        read.textContent = "Read";

        link.appendChild(title);
        link.appendChild(line);
        link.appendChild(read);
        item.appendChild(link);
        list.appendChild(item);
      });

      section.appendChild(list);
      container.appendChild(section);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", render);
  } else {
    render();
  }
})();