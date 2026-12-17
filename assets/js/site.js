/* Neha — portfolio scripts. Small and optional: every page works without them. */
(function () {
  "use strict";

  /* Mobile menu */
  var toggle = document.querySelector(".nav-toggle");
  var menu = document.getElementById("site-menu");
  if (toggle && menu) {
    var setOpen = function (open) {
      menu.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    };
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth >= 880) setOpen(false);
    });
  }

  /* Copy email */
  var copyButtons = document.querySelectorAll("[data-copy]");
  Array.prototype.forEach.call(copyButtons, function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy");
      var status = document.getElementById(btn.getAttribute("aria-describedby") || "") ||
        document.querySelector("[data-copy-status]");
      var done = function (ok) {
        if (!status) return;
        status.textContent = ok ? "Email address copied." : "Couldn't copy. The address is " + text + ".";
        window.clearTimeout(btn._t);
        btn._t = window.setTimeout(function () { status.textContent = ""; }, 4000);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallback(text)); });
      } else {
        done(fallback(text));
      }
    });
  });
  function fallback(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (err) {
      return false;
    }
  }

  /* Case study: highlight the section you're reading in the table of contents */
  var toc = document.querySelector(".toc");
  if (toc && "IntersectionObserver" in window) {
    var links = toc.querySelectorAll("a[href^='#']");
    var byId = {};
    Array.prototype.forEach.call(links, function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var current = null;
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var link = byId[entry.target.id];
          if (link && link !== current) {
            if (current) current.classList.remove("is-active");
            link.classList.add("is-active");
            current = link;
          }
        }
      });
    }, { rootMargin: "-20% 0px -70% 0px" });
    Object.keys(byId).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    var details = toc.querySelector("details");
    // On phones and tablets, start collapsed so the story comes first (open by default without JS)
    if (details && window.innerWidth < 1100) details.open = false;
    toc.addEventListener("click", function (e) {
      if (e.target.closest("a") && details && window.innerWidth < 1100) details.open = false;
    });
  }

  /* Case study: confidence-threshold trade-off (simulated numbers, clearly labelled on the page) */
  var slider = document.getElementById("threshold");
  if (slider) {
    // 1,000 simulated questions, bucketed by the model's confidence. acc = share answered correctly.
    var bins = [
      { c: 0.50, n: 60, acc: 0.52 }, { c: 0.55, n: 70, acc: 0.58 }, { c: 0.60, n: 80, acc: 0.63 },
      { c: 0.65, n: 90, acc: 0.69 }, { c: 0.70, n: 100, acc: 0.74 }, { c: 0.75, n: 110, acc: 0.80 },
      { c: 0.80, n: 120, acc: 0.85 }, { c: 0.85, n: 130, acc: 0.90 }, { c: 0.90, n: 120, acc: 0.94 },
      { c: 0.95, n: 120, acc: 0.97 }
    ];
    var total = bins.reduce(function (s, b) { return s + b.n; }, 0);
    var out = {
      value: document.getElementById("threshold-value"),
      auto: document.getElementById("auto-share"),
      wrong: document.getElementById("wrong-count"),
      human: document.getElementById("human-count"),
      barAuto: document.querySelector(".demo-bar .auto"),
      barWrong: document.querySelector(".demo-bar .wrong"),
      barHuman: document.querySelector(".demo-bar .human")
    };
    var render = function () {
      var t = parseFloat(slider.value);
      var auto = 0, wrong = 0;
      bins.forEach(function (b) {
        if (b.c >= t - 1e-9) { auto += b.n; wrong += b.n * (1 - b.acc); }
      });
      var human = total - auto;
      var right = auto - wrong;
      out.value.textContent = t.toFixed(2);
      out.auto.textContent = Math.round((auto / total) * 100) + "%";
      out.wrong.textContent = Math.round(wrong);
      out.human.textContent = human;
      out.barAuto.style.width = (right / total) * 100 + "%";
      out.barWrong.style.width = (wrong / total) * 100 + "%";
      out.barHuman.style.width = (human / total) * 100 + "%";
      slider.setAttribute("aria-valuetext", "Threshold " + t.toFixed(2) + ": " + Math.round((auto / total) * 100) +
        "% answered automatically, about " + Math.round(wrong) + " wrong answers, " + human + " sent to agronomists");
    };
    slider.addEventListener("input", render);
    render();
  }
})();
