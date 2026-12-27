/* LearnLattice standalone kit (docs/art-direction.md, "Standalone pages"), with static/css/standalone.css.
   - Dark mode: the same choice as the site (html.dark, localStorage "ll-dark"). The head snippet sets the class
     before first paint; this file wires every .lls-dark button, follows the choice made in another tab or in the
     page that embeds this one (storage event) and the system setting while nothing is saved, and prints light.
   - Pages that draw on a canvas listen for the "lls:theme" event on document and read colours with
     LLS.color("--ink") (any custom property), so the drawing follows the theme.
   No dependencies; safe to load with defer on any page. */
(function () {
  var root = document.documentElement, cls = root.classList, KEY = "ll-dark";

  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function systemDark() { try { return matchMedia("(prefers-color-scheme: dark)").matches; } catch (e) { return false; } }
  function sync() {
    var on = cls.contains("dark");
    var btns = document.querySelectorAll(".lls-dark");
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute("aria-pressed", on ? "true" : "false");
    }
  }
  function apply(on, silent) {
    var was = cls.contains("dark");
    cls.toggle("dark", !!on);
    sync();
    if (!silent && was !== !!on) {
      var ev;
      try { ev = new CustomEvent("lls:theme", { detail: { dark: !!on } }); }
      catch (e) { ev = document.createEvent("CustomEvent"); ev.initCustomEvent("lls:theme", false, false, { dark: !!on }); }
      document.dispatchEvent(ev);
    }
  }

  var LLS = window.LLS = window.LLS || {};
  LLS.isDark = function () { return cls.contains("dark"); };
  LLS.setDark = function (on) {
    apply(on);
    try { localStorage.setItem(KEY, on ? "1" : "0"); } catch (e) {}
  };
  /* the computed value of a custom property (or any CSS property) on <html>, trimmed: LLS.color("--accent") */
  LLS.color = function (name, el) {
    return getComputedStyle(el || document.body || root).getPropertyValue(name).trim();
  };
  LLS.onTheme = function (fn) { document.addEventListener("lls:theme", fn); };

  function wire() {
    sync();
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest(".lls-dark");
      if (b) LLS.setDark(!cls.contains("dark"));
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire); else wire();

  /* ---- names for controls, and spoken feedback ----
     Many of these pages show a label beside a slider or box without joining the two, and show "correct" by colour only. */
  var NAMES = {
    a1: "Fraction A, top number", a2: "Fraction A, bottom number", b1: "Fraction B, top number", b2: "Fraction B, bottom number",
    eff: "Efficiency, per cent", temp: "Temperature, degrees Celsius", tx: "Move right by", ty: "Move up by", rline: "Mirror line",
    rangle: "Angle of rotation", rcentre: "Centre of rotation", totalInput: "Total to share", cmSearch: "Search the map"
  };
  function text(n) { return n ? n.textContent.replace(/\s+/g, " ").replace(/[:\s]+$/, "").trim() : ""; }
  function nameOf(x) {
    if (NAMES[x.id]) return NAMES[x.id];
    var skill = x.closest(".atl-skill");
    if (skill) return text(skill.querySelector(".atl-skill-name")) + ", 1 to 4";
    for (var box = x.parentElement, i = 0; box && i < 3; box = box.parentElement, i++) {
      var labels = [].filter.call(box.querySelectorAll("label, .label"), function (l) {
        return !l.htmlFor && !l.contains(x) && (l.compareDocumentPosition(x) & Node.DOCUMENT_POSITION_FOLLOWING);
      });
      if (labels.length) return text(labels[labels.length - 1]);
    }
    return x.placeholder || "";
  }
  function names() {
    [].forEach.call(document.querySelectorAll("input:not([type=hidden]), select, textarea"), function (x) {
      if (x.getAttribute("aria-label") || x.getAttribute("aria-labelledby") || (x.labels && x.labels.length)) return;
      var n = nameOf(x);
      if (n) x.setAttribute("aria-label", n);
    });
  }
  function speak() {
    [].forEach.call(document.querySelectorAll("#feedback, .feedback, #message, #llScore, .fb, #fb"), function (x) {
      if (!x.closest("[aria-live], [role=status]")) x.setAttribute("role", "status");
    });
    var said = document.createElement("div");
    said.setAttribute("role", "status");
    said.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)";
    document.body.appendChild(said);
    document.addEventListener("click", function (e) {
      var o = e.target.closest && e.target.closest(".ll-opt");
      if (!o) return;
      setTimeout(function () {
        var right = o.parentElement.querySelector(".ll-opt.correct");
        if (o.classList.contains("wrong")) said.textContent = "Not right. The answer is " + text(right) + ".";
        else if (o.classList.contains("correct")) said.textContent = "Correct.";
      }, 60);
    });
  }
  /* The pages that move all the time get a pause button, and start still when the device asks for less motion. */
  function pauseButton() {
    var scene = document.querySelector("#cv, #box");
    if (!/\/(circuits|particles|waves)(\.html)?\/?$/.test(location.pathname) || !scene || !window.requestAnimationFrame) return;
    var real = window.requestAnimationFrame.bind(window), waiting = null, b = document.createElement("button");
    var still = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
    window.requestAnimationFrame = function (fn) { if (still) { waiting = fn; return 0; } return real(fn); };
    function once() { var fn = waiting; if (fn) { waiting = null; real(fn); } }
    function show() { b.textContent = still ? "Play the animation" : "Pause the animation"; }
    b.type = "button";
    b.style.cssText = "display:block;margin:10px auto;min-height:44px;padding:8px 18px;border-radius:999px;border:1.5px solid currentColor;background:transparent;color:inherit;font:700 15px/1.2 inherit;font-family:inherit;cursor:pointer";
    b.addEventListener("click", function () { still = !still; show(); if (!still) once(); });
    document.addEventListener("input", function () { if (still) setTimeout(once, 0); });
    show();
    scene.parentNode.insertBefore(b, scene.nextSibling);
  }
  function help() {
    names(); speak(); pauseButton();
    if (window.MutationObserver) {
      var due = 0;
      new MutationObserver(function () { if (!due) due = setTimeout(function () { due = 0; names(); }, 150); }).observe(document.body, { childList: true, subtree: true });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", help); else help();

  /* another tab, or the page that embeds this one, changed the choice */
  window.addEventListener("storage", function (e) {
    if (e.key === KEY) apply(e.newValue === "1" || (e.newValue === null && systemDark()));
  });
  try {
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function (e) {
      if (saved() === null) apply(e.matches);
    });
  } catch (e) {}

  /* print on light paper (canvas pages redraw through lls:theme) */
  var printedDark = false;
  window.addEventListener("beforeprint", function () { printedDark = cls.contains("dark"); if (printedDark) apply(false); });
  window.addEventListener("afterprint", function () { if (printedDark) apply(true); });
})();
