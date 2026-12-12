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
