/* LearnLattice classroom (Present) mode. Readable source; edited for T03 (student-safe decks), Dec 2026. */
!(function () {
  var e = document.getElementById("classroomModeBtn"),
    t = document.getElementById("classroomOverlay");
  if (e && t) {
    var s = document.getElementById("cmStage"),
      i = document.getElementById("cmCounter"),
      n = document.getElementById("cmProgress"),
      c = document.getElementById("cmPrev"),
      l = document.getElementById("cmNext"),
      a = document.getElementById("cmClose"),
      d = document.getElementById("cmViewToggle"),
      r = document.getElementById("cmTimerDisplay"),
      o = document.getElementById("cmTimerValue"),
      m = document.getElementById("cmTimerToggle"),
      v = document.getElementById("cmTimerReset"),
      u = [],
      h = 0,
      p = "teacher",
      f = null,
      y = 0,
      g = !1,
      b = 0;
    (m && m.addEventListener("click", M),
      v &&
        v.addEventListener("click", function () {
          (T(), (y = b), 0 === b ? (r.style.display = "none") : C());
        }),
      d &&
        d.addEventListener("click", function (e) {
          var t = e.target.closest(".cm-view-btn");
          t && t.dataset.view && I(t.dataset.view);
        }),
      e.addEventListener("click", function () {
        if (
          ((function () {
            u = [];
            var e,
              t = window.__lessonData || null,
              s =
                t &&
                (t.hook ||
                  t.warmup ||
                  t.timeline ||
                  (t.teacherMoves && t.teacherMoves.length));
            if (!t || !s) {
              var i = document.querySelector(".rs-header h1, .pk-title"),
                n = document.querySelector(".rs-hook, .rs-desc, .pk-lede");
              return (
                u.push({
                  html:
                    '<div class="cms cms-title"><h1>' +
                    (i ? i.textContent : "Untitled") +
                    "</h1>" +
                    (n
                      ? '<p class="cms-subtitle">' + n.textContent + "</p>"
                      : "") +
                    "</div>",
                  type: "title",
                  view: "both",
                }),
                void (u = u.concat(L())).push(w(t || { title: "" }))
              );
            }
            (u.push(
              (function (e) {
                var t = [];
                return (
                  e.subject && t.push(e.subject),
                  e.yearLevels &&
                    e.yearLevels.length &&
                    t.push(e.yearLevels.join(" & ")),
                  e.duration && t.push(e.duration),
                  {
                    html:
                      '<div class="cms cms-title">' +
                      (t.length
                        ? '<div class="cms-meta">' +
                          t.map(k).join(" · ") +
                          "</div>"
                        : "") +
                      "<h1>" +
                      k(e.title) +
                      "</h1>" +
                      (e.description
                        ? '<p class="cms-subtitle">' + k(e.description) + "</p>"
                        : "") +
                      "</div>",
                    type: "title",
                    view: "teacher",
                  }
                );
              })(t),
            ),
            /* the student title slide has no description: descriptions are written for teachers */
            u.push({ html: u[u.length - 1].html.replace(/<p class="cms-subtitle">[\s\S]*?<\/p>/, ""), type: "title", view: "student" }),
              (e = (function (e) {
                if (!e.soi) return null;
                var t = "";
                e.keyConcepts &&
                  e.keyConcepts.length &&
                  (t =
                    '<div class="cms-pills">' +
                    e.keyConcepts
                      .map(function (e) {
                        return (
                          '<span class="cms-pill cms-pill-concept">' +
                          k(e) +
                          "</span>"
                        );
                      })
                      .join("") +
                    "</div>");
                var s =
                  e.globalContexts && e.globalContexts.length
                    ? '<div class="cms-gc">' + k(e.globalContexts[0]) + "</div>"
                    : "";
                return {
                  html:
                    '<div class="cms cms-soi"><div class="cms-badge">💡 Statement of Inquiry</div><blockquote>' +
                    k(e.soi) +
                    "</blockquote>" +
                    t +
                    s +
                    "</div>",
                  type: "soi",
                  view: "both",
                };
              })(t)) && u.push(e),
              (e = (function (e) {
                return e.hook
                  ? {
                      html:
                        '<div class="cms cms-hook"><div class="cms-badge">🎯 Hook</div><blockquote>' +
                        k(e.hook) +
                        '</blockquote><p class="cms-note">Read aloud. Let it land. Don\'t explain yet.</p></div>',
                      type: "hook",
                      view: "teacher",
                    }
                  : null;
              })(t)) && (u.push(e), u.push({ html: e.html.replace(/<p class="cms-note">[\s\S]*?<\/p>/, ""), type: "hook", view: "student" })),
              (e = (function (e) {
                return e.warmup
                  ? {
                      html:
                        '<div class="cms cms-warmup"><div class="cms-badge">🔥 Warm-Up</div><p>' +
                        k(e.warmup) +
                        '</p><button type="button" class="cms-timer-cta" data-timer="300">⏱ Start 5 min timer</button></div>',
                      type: "warmup",
                      view: "teacher", /* warm-ups are written to the teacher ("Show students... Ask...") */
                      timer: 300,
                    }
                  : null;
              })(t)) && u.push(e),
              (e = (function (e) {
                if (!e.timeline) return null;
                var t = e.timeline.split(" | "),
                  s =
                    '<div class="cms cms-timeline"><div class="cms-badge">⏱ Lesson Timeline</div><div class="cms-timeline-track">';
                return (
                  t.forEach(function (e, t) {
                    var i = e.split(": "),
                      n = i[0] || "",
                      c = i.length > 1 ? i.slice(1).join(": ") : i[0];
                    s +=
                      '<div class="cms-tl-node"><div class="cms-tl-dot">' +
                      (t + 1) +
                      '</div><div class="cms-tl-body"><div class="cms-tl-time">' +
                      k(n) +
                      '</div><div class="cms-tl-desc">' +
                      k(c) +
                      "</div></div></div>";
                  }),
                  {
                    html: (s += "</div></div>"),
                    type: "timeline",
                    view: "teacher",
                  }
                );
              })(t)) && u.push(e),
              (u = (u = (u = u.concat(
                (function (e) {
                  if (!e.timeline) return [];
                  var t = e.timeline.split(" | ");
                  return t.map(function (e, s) {
                    var i = e.split(": "),
                      n = i[0] || "",
                      c = i.length > 1 ? i.slice(1).join(": ") : i[0],
                      l = 0,
                      a = n.match(/(\d+)\s*-\s*(\d+)/);
                    return (
                      a && (l = 60 * (parseInt(a[2]) - parseInt(a[1]))),
                      {
                        html:
                          '<div class="cms cms-phase"><div class="cms-badge">Phase ' +
                          (s + 1) +
                          " of " +
                          t.length +
                          '</div><div class="cms-phase-time">' +
                          k(n) +
                          "</div><p>" +
                          k(c) +
                          "</p>" +
                          (l > 0
                            ? '<button type="button" class="cms-timer-cta" data-timer="' +
                              l +
                              '">⏱ Start ' +
                              Math.round(l / 60) +
                              " min timer</button>"
                            : "") +
                          "</div>",
                        type: "phase",
                        view: "teacher",
                        timer: l > 0 ? l : 0,
                      }
                    );
                  });
                })(t),
              )).concat(L())).concat(
                (function (e) {
                  return e.teacherMoves && e.teacherMoves.length
                    ? e.teacherMoves.map(function (t, s) {
                        return {
                          html:
                            '<div class="cms cms-move"><div class="cms-badge">🧭 Teacher Move ' +
                            (s + 1) +
                            "/" +
                            e.teacherMoves.length +
                            "</div><h2>" +
                            k(t.title) +
                            "</h2><p>" +
                            k(t.description) +
                            "</p></div>",
                          type: "move",
                          view: "teacher",
                        };
                      })
                    : [];
                })(t),
              )),
              (e = (function (e) {
                if (!e.listenFor || !e.listenFor.length) return null;
                var t =
                  '<div class="cms cms-listen"><div class="cms-badge">👂 What to Listen For</div><div class="cms-listen-grid">';
                return (
                  e.listenFor.forEach(function (e) {
                    var s = (e.level || "")
                      .toLowerCase()
                      .replace(/[^a-z]/g, "");
                    t +=
                      '<div class="cms-listen-row cms-ll-' +
                      s +
                      '"><span class="cms-ll-badge">' +
                      k(e.level) +
                      '</span><span class="cms-ll-text">"' +
                      k(e.phrase) +
                      '"</span></div>';
                  }),
                  {
                    html: (t += "</div></div>"),
                    type: "listen",
                    view: "teacher",
                  }
                );
              })(t)) && u.push(e),
              (u = u.concat(
                (function (e) {
                  return e.misconceptions && e.misconceptions.length
                    ? e.misconceptions.map(function (t, s) {
                        return {
                          html:
                            '<div class="cms cms-myth"><div class="cms-badge">⚠️ Misconception ' +
                            (s + 1) +
                            "/" +
                            e.misconceptions.length +
                            '</div><div class="cms-myth-box"><div class="cms-myth-label">Students may say:</div><p class="cms-myth-quote">"' +
                            k(t.myth) +
                            '"</p></div>' +
                            (t.why
                              ? '<div class="cms-myth-why">' +
                                k(t.why) +
                                "</div>"
                              : "") +
                            '<div class="cms-myth-truth"><div class="cms-myth-label cms-myth-label-truth">The reality:</div><p>' +
                            k(t.truth) +
                            "</p></div></div>",
                          type: "misconception",
                          view: "teacher",
                        };
                      })
                    : [];
                })(t),
              )),
              (e = (function (e) {
                if (!e.sentenceStarters) return null;
                var t = e.sentenceStarters,
                  s = !1,
                  i =
                    '<div class="cms cms-starters"><div class="cms-badge">✏️ Sentence Starters</div><div class="cms-starters-columns">';
                return (
                  [
                    { key: "describing", label: "Describing", icon: "📝" },
                    { key: "explaining", label: "Explaining", icon: "💭" },
                    { key: "justifying", label: "Justifying", icon: "⚖️" },
                    { key: "approaching", label: "Approaching", icon: "🟢" },
                    { key: "meeting", label: "Meeting", icon: "🟡" },
                    { key: "exceeding", label: "Exceeding", icon: "🔴" },
                  ].forEach(function (e) {
                    t[e.key] &&
                      t[e.key].length &&
                      ((s = !0),
                      (i +=
                        '<div class="cms-starter-col"><div class="cms-starter-heading">' +
                        e.icon +
                        " " +
                        e.label +
                        "</div>"),
                      t[e.key].forEach(function (e) {
                        i +=
                          '<div class="cms-starter-item">"' + k(e) + '"</div>';
                      }),
                      (i += "</div>"));
                  }),
                  (i += "</div></div>"),
                  s ? { html: i, type: "starters", view: "student" } : null
                );
              })(t)) && u.push(e),
              (e = (function (e) {
                if (
                  !e.differentiated ||
                  (!e.differentiated.approaching &&
                    !e.differentiated.meeting &&
                    !e.differentiated.exceeding)
                )
                  return null;
                var t = e.differentiated,
                  s =
                    '<div class="cms cms-diff"><div class="cms-badge">🎯 Differentiated Tasks</div><div class="cms-diff-cols">';
                return (
                  t.approaching &&
                    (s +=
                      '<div class="cms-diff-card cms-dc-green"><div class="cms-dc-label">🟢 Approaching</div><p>' +
                      k(t.approaching) +
                      "</p></div>"),
                  t.meeting &&
                    (s +=
                      '<div class="cms-diff-card cms-dc-amber"><div class="cms-dc-label">🟡 Meeting</div><p>' +
                      k(t.meeting) +
                      "</p></div>"),
                  t.exceeding &&
                    (s +=
                      '<div class="cms-diff-card cms-dc-red"><div class="cms-dc-label">🔴 Exceeding</div><p>' +
                      k(t.exceeding) +
                      "</p></div>"),
                  { html: (s += "</div></div>"), type: "diff", view: "student" }
                );
              })(t)) && u.push(e),
              (e = (function (e) {
                if (!e.selfCheck || !e.selfCheck.length) return null;
                var t =
                  '<div class="cms cms-check"><div class="cms-badge">✅ Self-Check</div><div class="cms-check-levels">';
                return (
                  e.selfCheck.forEach(function (e) {
                    ((t +=
                      '<div class="cms-check-level"><div class="cms-check-label">' +
                      k(e.level) +
                      "</div>"),
                      e.items &&
                        e.items.forEach(function (e) {
                          t +=
                            '<div class="cms-check-item">☐ ' + k(e) + "</div>";
                        }),
                      (t += "</div>"));
                  }),
                  {
                    html: (t += "</div></div>"),
                    type: "selfcheck",
                    view: "student",
                  }
                );
              })(t)) && u.push(e),
              (e = (function (e) {
                if (!e.exitTicket || !e.exitTicket.length) return null;
                var t =
                  '<div class="cms cms-exit"><div class="cms-badge">🎫 Exit Ticket</div><p class="cms-exit-sub">Last 3 minutes. Sticky note or whiteboard</p><div class="cms-exit-qs">';
                return (
                  e.exitTicket.forEach(function (e, s) {
                    t +=
                      '<div class="cms-exit-q"><span class="cms-exit-num">' +
                      (s + 1) +
                      "</span><span>" +
                      k(e) +
                      "</span></div>";
                  }),
                  {
                    html: (t +=
                      '</div><button type="button" class="cms-timer-cta" data-timer="180">⏱ Start 3 min timer</button></div>'),
                    type: "exit",
                    view: "both",
                    timer: 180,
                  }
                );
              })(t)) && u.push(e),
              u.push(w(t)));
          })(),
          (h = 0),
          (p = "teacher"),
          d)
        ) {
          d.querySelectorAll(".cm-view-btn").forEach(function (e) {
            e.classList.remove("active");
            e.setAttribute("aria-pressed", "false");
          });
          var e = d.querySelector('[data-view="teacher"]');
          e && (e.classList.add("active"), e.setAttribute("aria-pressed", "true"));
        }
        (t.classList.add("open"),
          t.setAttribute("aria-hidden", "false"),
          (document.body.style.overflow = "hidden"),
          behind(true),
          x(),
          l.focus());
      }),
      a.addEventListener("click", S),
      l.addEventListener("click", q),
      c.addEventListener("click", B),
      /* keep Tab inside Present mode: the page behind it is hidden */
      t.addEventListener("keydown", function (e) {
        if (e.key !== "Tab") return;
        var F = [].filter.call(t.querySelectorAll("button, a[href], summary, input, [tabindex='0']"), function (x) { return !x.disabled && x.getClientRects().length; });
        if (!F.length) return;
        var A = F[0], Z = F[F.length - 1];
        if (e.shiftKey && document.activeElement === A) { e.preventDefault(); Z.focus(); }
        else if (!e.shiftKey && document.activeElement === Z) { e.preventDefault(); A.focus(); }
      }),
      document.addEventListener("keydown", function (e) {
        t.classList.contains("open") &&
          ("Escape" === e.key && S(),
          ("ArrowRight" !== e.key && (" " !== e.key || e.target.closest("button, a, summary, input"))) ||
            (e.preventDefault(), q()),
          "ArrowLeft" === e.key && (e.preventDefault(), B()),
          ("t" !== e.key && "T" !== e.key) || (e.preventDefault(), M()),
          ("v" !== e.key && "V" !== e.key) ||
            (e.preventDefault(), I("teacher" === p ? "student" : "teacher")));
      }),
      s.addEventListener("click", function (e) {
        var rv = e.target.closest(".cms-reveal");
        if (rv) { rv.outerHTML = '<span class="cms-revealed">' + rv.getAttribute("data-level") + "</span>"; return; }
        "A" === e.target.tagName ||
          e.target.closest(".cms-timer-cta") ||
          e.target.closest("button") ||
          e.target.closest("details") ||
          q();
      }));
  }
  function k(e) {
    if (!e) return "";
    var t = document.createElement("div");
    return ((t.textContent = e), t.innerHTML);
  }
  function w(e) {
    return {
      html:
        '<div class="cms cms-end"><div class="cms-end-icon">✨</div><h2>' +
        k(e.title || "End") +
        '</h2><p class="cms-end-sub">End of lesson flow</p></div>',
      type: "end",
      view: "both",
    };
  }
  /* Lesson body -> slides, with an audience for every slide (ticket T03, Dec 2026).
     Positive inclusion: a body section reaches the STUDENT deck only when its heading is a recognised
     student-facing heading (The Hook, The Investigation, Method, Practice Questions...). Teacher sections
     (Teaching Notes, Pacing Guide, Differentiation, rubrics, annotations, answers...) and any heading we do
     not recognise stay in the TEACHER deck. Exemplar responses go to students with their achievement level
     hidden behind a "Reveal level" button the teacher presses after the class has judged the work.
     Separators and empty blocks never become slides. */
  var TEACH_H = /teach(ing|er)|pacing|listening for|marking|mark scheme|rubric|annotation|why this is level|commentary|alignment|differentiat|misconception|formative assessment|checkpoint|what.?s included|suggested use|using this exemplar|what you should find|\banswers?\b|\bsolutions?\b|unit structure|overview|why this (investigation|works|matters)|eal|adaptation|cross-disciplinary|launch \(|during the investigation|pulling it together|assessment pairing|safety note|facilitat|preparation|prep\b|sequencing|extension for teachers|background for teachers|connections to/i;
  var STUDENT_H = /^(act \d+\b|the hook|hook\b|the investigation|investigation tasks?|investigation questions|tiered tasks|the task|your task|task \d|the assessment task|the experiment|the sequel|inquiry prompts|core concepts?|key vocabulary|vocabulary|worked examples?|example \d|practice( questions)?|common mistakes|build the pattern|extend the thinking|student task sheet|set ?up\b|method|procedure|equipment|materials|results( table)?|data( collection)?|analys[ie]s?|the context|setting up the model|solving and interpreting|reflecting|reflection|questions?\b|part [a-e]\b|the science|the challenge|the problem|the question|the data|predict|explore|investigate|try it|challenge|student response|annotated student response|levels? \d|what the student wrote|the claim|think about it|your turn|discussion questions|exit question)/i;
  var LEVEL_IN_H = /\s*[\(\.:,·-]*\s*(achiev(ing|ement)\s+)?levels?\s*\d\s*[-–]\s*\d\s*\)?:?/i;
  function clean(h) { return h.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(); }
  function L() {
    var e = [],
      t = document.querySelector(".resource-content");
    if (!t) return e;
    var s = t.children, i = [], h2 = "teacher", h3 = null;
    function aud() { return h3 || h2; }
    function view() { return aud() === "student" ? "both" : "teacher"; }
    function n() {
      if (i.length) {
        for (var t = 0; t < i.length; t += 2)
          e.push({ html: '<div class="cms cms-content">' + i.slice(t, t + 2).join("") + "</div>", type: "content", view: view() });
        i = [];
      }
    }
    function classify(txt) { return TEACH_H.test(txt) ? "teacher" : STUDENT_H.test(txt) ? "student" : "teacher"; }
    function heading(l, tag) {
      var txt = clean(l.innerHTML), who = tag === "h2" ? classify(txt) : (h2 === "student" ? classify(txt) : "teacher");
      if (tag === "h2") { h2 = who; h3 = null; } else { h3 = who; }
      var lv = txt.match(LEVEL_IN_H);
      if (who === "student" && lv) {
        var masked = txt.replace(LEVEL_IN_H, "").replace(/[\s\.:·-]+$/, "");
        e.push({ html: '<div class="cms cms-section"><' + tag + ">" + l.innerHTML + "</" + tag + "></div>", type: tag === "h2" ? "section" : "subsection", view: "teacher" });
        e.push({ html: '<div class="cms cms-section"><' + tag + ">" + k(masked) + '</' + tag + '><button type="button" class="cms-reveal" data-level="' + k(lv[0].replace(/^[\s\(\.:,·-]+|[\s\):]+$/g, "")) + '">Reveal level</button></div>', type: tag === "h2" ? "section" : "subsection", view: "student" });
      } else e.push({ html: '<div class="cms cms-section"><' + tag + ">" + l.innerHTML + "</" + tag + "></div>", type: tag === "h2" ? "section" : "subsection", view: view() });
    }
    for (var c = 0; c < s.length; c++) {
      var l = s[c], a = l.tagName;
      if ("HR" === a) continue;
      if ("H2" === a) { n(); heading(l, "h2"); continue; }
      if ("H3" === a) { n(); heading(l, "h3"); continue; }
      var txt = (l.textContent || "").trim();
      if (!txt && !l.querySelector("img, svg, table, iframe, video")) continue;
      if ("BLOCKQUOTE" === a) { n(); e.push({ html: '<div class="cms cms-content"><blockquote>' + l.innerHTML + "</blockquote></div>", type: "content", view: view() }); }
      else if ("TABLE" === a) { n(); e.push({ html: '<div class="cms cms-content" style="overflow-x:auto">' + l.outerHTML + "</div>", type: "content", view: view() }); }
      else if ("UL" === a || "OL" === a) {
        n();
        var d = l.querySelectorAll(":scope > li");
        if (d.length > 5) {
          for (var r = Math.ceil(d.length / 2), o = "<" + a + ">", m = "<" + a + ' start="' + (r + 1) + '">', v = 0; v < d.length; v++)
            v < r ? (o += "<li>" + d[v].innerHTML + "</li>") : (m += "<li>" + d[v].innerHTML + "</li>");
          e.push({ html: '<div class="cms cms-content">' + o + "</" + a + "></div>", type: "content", view: view() });
          e.push({ html: '<div class="cms cms-content">' + m + "</" + a + "></div>", type: "content", view: view() });
        } else e.push({ html: '<div class="cms cms-content"><' + a + ">" + l.innerHTML + "</" + a + "></div>", type: "content", view: view() });
      } else if ("P" === a) {
        var f = l.firstElementChild;
        (f && ("STRONG" === f.tagName || "B" === f.tagName) && f.textContent.length > 0.4 * txt.length) || txt.length > 150
          ? (n(), e.push({ html: '<div class="cms cms-content"><p>' + l.innerHTML + "</p></div>", type: "content", view: view() }))
          : (i.push("<p>" + l.innerHTML + "</p>"), i.length >= 2 && n());
      } else (i.push(l.outerHTML), i.length >= 3 && n());
    }
    n();
    /* drop student-visible section headings that ended up with no student content after them */
    return e.filter(function (x, j) {
      if (x.view === "teacher" || (x.type !== "section" && x.type !== "subsection")) return true;
      for (var q = j + 1; q < e.length; q++) { if (e[q].view === "teacher") continue; return e[q].type === "content" || (x.type === "section" && e[q].type === "subsection" && q + 1 < e.length && e[q + 1].type === "content" && e[q + 1].view !== "teacher"); }
      return false;
    });
  }
  function E() {
    return u.filter(function (e) {
      return "both" === e.view || e.view === p;
    });
  }
  function x() {
    var e = E();
    if ((h >= e.length && (h = e.length - 1), h < 0 && (h = 0), e[h])) {
      ((s.innerHTML = e[h].html),
        (i.textContent = h + 1 + " / " + e.length),
        (c.disabled = 0 === h),
        (l.disabled = h === e.length - 1),
        (function () {
          var e = E();
          ((n.innerHTML = ""),
            e.forEach(function (e, t) {
              var s = document.createElement("span");
              ((s.className = "cm-dot"),
                t === h
                  ? s.classList.add("active")
                  : t < h && s.classList.add("visited"));
              var i = e.type;
              ("hook" === i || "warmup" === i
                ? s.classList.add("cm-dot-warm")
                : "move" === i ||
                    "listen" === i ||
                    "misconception" === i ||
                    "phase" === i
                  ? s.classList.add("cm-dot-teacher")
                  : "starters" === i || "selfcheck" === i || "diff" === i
                    ? s.classList.add("cm-dot-student")
                    : "exit" === i && s.classList.add("cm-dot-exit"),
                (s.dataset.index = t),
                s.addEventListener("click", function () {
                  ((h = parseInt(this.dataset.index)), x());
                }),
                n.appendChild(s));
            }));
        })());
      var t = s.querySelector(".cms-timer-cta");
      (t &&
        t.addEventListener("click", function () {
          var e,
            t = parseInt(this.dataset.timer) || 0;
          t > 0 &&
            ((e = t),
            T(),
            (b = e),
            (y = e),
            (g = !0),
            (r.style.display = "flex"),
            (m.textContent = "⏸"),
            C(),
            (f = setInterval(function () {
              g &&
                (y--,
                C(),
                y <= 0 &&
                  (T(),
                  (o.textContent = "TIME'S UP"),
                  o.classList.add("cm-timer-done"),
                  setTimeout(function () {
                    o.classList.remove("cm-timer-done");
                  }, 5e3)));
            }, 1e3)));
        }),
        window.renderMathInElement &&
          renderMathInElement(s, {
            delimiters: [
              { left: "$$", right: "$$", display: !0 },
              { left: "$", right: "$", display: !1 },
            ],
            throwOnError: !1,
          }));
    }
  }
  function T() {
    ((g = !1), f && (clearInterval(f), (f = null)), m && (m.textContent = "▶"));
  }
  function M() {
    if ("none" === r.style.display || !r.style.display)
      return (
        T(),
        (b = 0),
        (y = 0),
        (g = !0),
        (r.style.display = "flex"),
        (m.textContent = "⏸"),
        C(),
        void (f = setInterval(function () {
          g && (y++, C());
        }, 1e3))
      );
    if (g) ((g = !1), (m.textContent = "▶"));
    else if (((g = !0), (m.textContent = "⏸"), !f)) {
      var e = b > 0 ? -1 : 1;
      f = setInterval(function () {
        g &&
          ((y += e),
          C(),
          b > 0 &&
            y <= 0 &&
            (T(),
            (o.textContent = "TIME'S UP"),
            o.classList.add("cm-timer-done")));
      }, 1e3);
    }
  }
  function C() {
    var e = Math.abs(y),
      t = Math.floor(e / 60),
      s = e % 60;
    ((o.textContent = (t < 10 ? "0" : "") + t + ":" + (s < 10 ? "0" : "") + s),
      b > 0 && y <= 60 && y > 0
        ? o.classList.add("cm-timer-warn")
        : o.classList.remove("cm-timer-warn"));
  }
  function I(e) {
    if (e !== p) {
      if (((p = e), d)) {
        d.querySelectorAll(".cm-view-btn").forEach(function (e) {
          e.classList.remove("active");
          e.setAttribute("aria-pressed", "false");
        });
        var t = d.querySelector('[data-view="' + e + '"]');
        t && (t.classList.add("active"), t.setAttribute("aria-pressed", "true"));
      }
      var s = E();
      (h >= s.length && (h = s.length - 1), x());
    }
  }
  function S() {
    behind(false);
    (t.classList.remove("open"),
      t.setAttribute("aria-hidden", "true"),
      (document.body.style.overflow = ""),
      T(),
      r && (r.style.display = "none"));
    e.focus();
  }
  /* everything outside the overlay: inert while presenting, so Tab and screen readers stay on the slides */
  function behind(off) {
    for (var x = t; x && x !== document.body; x = x.parentElement)
      [].forEach.call(x.parentElement.children, function (y) {
        if (y !== x && y.tagName !== "SCRIPT" && y.tagName !== "STYLE") { if (off) y.setAttribute("inert", ""); else y.removeAttribute("inert"); }
      });
  }
  function q() {
    var e = E();
    h < e.length - 1 && (h++, x(), l.disabled && document.activeElement === document.body && c.focus());
  }
  function B() {
    h > 0 && (h--, x(), c.disabled && document.activeElement === document.body && l.focus());
  }
})();
