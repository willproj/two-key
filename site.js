/* Two-Key: the home page's try-it demos. Everything on the page reads fine
   without this file; it only makes the album, the rule and the contact
   sheet respond. All text comes from data attributes, so it's the same file
   for every language. */
(function () {
  "use strict";
  var fill = function (t, n, m) {
    t = t.replace("{n}", n);
    return m === undefined ? t : t.replace("{m}", m);
  };

  /* The sealed album. Friends arrive and leave; once enough are here it can
     open, and if people leave again it locks. */
  var album = document.querySelector("[data-demo]");
  if (album) {
    var need = Number(album.dataset.need);
    var friends = Array.prototype.slice.call(album.querySelectorAll("[data-friend]"));
    var status = album.querySelector("[data-status]");
    var openButton = album.querySelector("[data-open]");

    var hereCount = function () {
      return friends.filter(function (f) { return f.getAttribute("aria-pressed") === "true"; }).length;
    };
    var update = function () {
      var here = hereCount();
      var ready = here >= need;
      album.style.setProperty("--progress", Math.min(here / need, 1).toFixed(2));
      album.dataset.ready = ready ? "true" : "false";
      if (album.dataset.state === "open" && !ready) {
        album.dataset.state = "sealed";
      }
      if (album.dataset.state === "open") {
        status.textContent = album.dataset.opened;
        openButton.disabled = true;
      } else {
        status.textContent = here === 1 && album.dataset.touched ? album.dataset.waiting
          : fill(album.dataset.here, Math.min(here, need), need);
        openButton.disabled = !ready;
      }
    };
    friends.forEach(function (f) {
      if (f.tagName !== "BUTTON") return;
      f.addEventListener("click", function () {
        album.dataset.touched = "1";
        f.setAttribute("aria-pressed", f.getAttribute("aria-pressed") === "true" ? "false" : "true");
        update();
      });
    });
    openButton.addEventListener("click", function () {
      album.dataset.state = "open";
      update();
      // The button hides once the album is open, so keep keyboard focus nearby.
      status.setAttribute("tabindex", "-1");
      status.focus({ preventScroll: true });
    });
    update();
  }

  /* Your rule: how many people, and whether everyone or most of you. */
  var rule = document.querySelector("[data-rule]");
  if (rule) {
    var size = rule.querySelector("input[type=range]");
    var output = rule.querySelector("output");
    var sentence = rule.querySelector(".rule-sentence");
    var detail = rule.querySelector(".rule-detail");
    var people = rule.querySelector(".people");
    var template = people.firstElementChild.cloneNode(true);
    template.classList.remove("needed");

    var render = function () {
      var n = Number(size.value);
      var mode = rule.querySelector("input[name=rule-mode]:checked").value;
      var needed = mode === "all" ? n : Math.floor(n / 2) + 1;
      // Lead with "most of you"; the count is only the supporting detail.
      if (n === 2 || mode === "all") {
        sentence.textContent = n === 2 ? rule.dataset.both : fill(rule.dataset.all, n);
        detail.textContent = rule.dataset.reunion;
      } else {
        sentence.textContent = rule.dataset.most;
        detail.textContent = fill(rule.dataset.detail, needed, n);
      }
      output.textContent = fill(rule.dataset.people, n);
      size.setAttribute("aria-valuetext", output.textContent);
      while (people.children.length < n) people.appendChild(template.cloneNode(true));
      while (people.children.length > n) people.removeChild(people.lastElementChild);
      Array.prototype.forEach.call(people.children, function (p, i) {
        p.classList.toggle("needed", i < needed);
      });
    };
    size.addEventListener("input", render);
    Array.prototype.forEach.call(rule.querySelectorAll("input[name=rule-mode]"), function (r) {
      r.addEventListener("change", render);
    });
    render();
  }

  /* The contact sheet develops the first time it scrolls into view. */
  var sheet = document.querySelector(".sheet");
  if (sheet) {
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      sheet.classList.add("developed");
    } else {
      var watch = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            sheet.classList.add("developed");
            watch.disconnect();
          }
        });
      }, { threshold: 0.3 });
      watch.observe(sheet);
    }
  }
})();
