/* Tiered sentence frames: copy buttons, tier switches, the non-writing activities (order / sort) and, on
   /eal/sentence-frames/, the subject -> criterion -> command term -> tier picker with print and share.
   Used by layouts/pages/eal-frames.html and layouts/partials/eal/frames-for.html. No dependencies. */
(function () {
  'use strict';
  var d = document;
  function $$(sel, root) { return Array.prototype.slice.call((root || d).querySelectorAll(sel)); }
  function txt(el) { return (el.textContent || '').replace(/\s+/g, ' ').trim(); }

  /* ── copy ───────────────────────────────────────────────────────────────────────────────────── */
  function copyText(text, btn) {
    function done() {
      if (!btn) return;
      btn.classList.add('done');
      var old = btn.getAttribute('data-label');
      if (old === null && btn.classList.contains('ef-btn')) { btn.setAttribute('data-label', btn.textContent); }
      if (btn.classList.contains('ef-btn')) btn.textContent = 'Copied ✓';
      setTimeout(function () {
        btn.classList.remove('done');
        if (btn.getAttribute('data-label') !== null) btn.textContent = btn.getAttribute('data-label');
      }, 1400);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(); });
    } else { fallback(); }
    function fallback() {
      var ta = d.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      d.body.appendChild(ta); ta.select();
      try { d.execCommand('copy'); done(); } catch (e) { /* ignore */ }
      d.body.removeChild(ta);
    }
  }
  d.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-copy]');
    if (b) { copyText(b.getAttribute('data-copy'), b); }
  });

  function framesText(scope) {
    var out = [];
    var title = scope.querySelector('.ef-term, .efp-item > summary b, h3');
    if (title) out.push(txt(title).replace(/\s+(Lower|Middle|Higher)$/, ''));
    var meaning = scope.querySelector('.ef-meaning');
    if (meaning) out.push(txt(meaning));
    $$('.ef-tier', scope).forEach(function (t) {
      if (t.hidden) return;
      var h = t.querySelector('.ef-tier-h');
      out.push('');
      out.push(h ? txt(h).replace(/^\s*/, '') : '');
      $$('.ef-list li > span:first-child', t).forEach(function (s) { out.push('- ' + txt(s)); });
      var w = $$('.ef-words li', t).map(txt);
      if (w.length) out.push(w.join(' / '));
    });
    return out.join('\n');
  }

  /* ── tier bars (partial) ────────────────────────────────────────────────────────────────────── */
  function setTier(scope, tier) {
    $$('.ef-tier', scope).forEach(function (t) { t.hidden = !!tier && t.getAttribute('data-tier') !== tier; });
  }
  $$('[data-ef-scope]').forEach(function (scope) {
    var bar = scope.querySelector('.efp-tierbar');
    if (!bar) return;
    bar.hidden = false;
    var start = bar.querySelector('[aria-pressed="true"]');
    if (start) setTier(scope, start.getAttribute('data-tier'));
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('[data-tier]');
      if (!b) return;
      $$('[data-tier]', bar).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      setTier(scope, b.getAttribute('data-tier'));
    });
  });

  /* ── activities ─────────────────────────────────────────────────────────────────────────────── */
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function initOrder(box) {
    var list = box.querySelector('ol.ef-strips');
    var msg = box.querySelector('.ef-act-msg');
    var built = box.querySelector('.ef-built');
    var sel = null;
    function items() { return $$(':scope > li', list); }
    function clearMarks() {
      $$('.ef-strip', list).forEach(function (s) { s.classList.remove('ok', 'no'); });
      msg.textContent = ''; msg.classList.remove('win'); built.hidden = true;
    }
    function select(s) {
      if (sel) sel.classList.remove('sel');
      sel = s; if (s) s.classList.add('sel');
    }
    function swap(a, b) {
      var la = a.closest('li'), lb = b.closest('li');
      var next = lb.nextSibling === la ? lb : lb.nextSibling;
      list.insertBefore(lb, la);
      list.insertBefore(la, next);
      clearMarks();
    }
    function move(s, dir) {
      var li = s.closest('li');
      var sib = dir < 0 ? li.previousElementSibling : li.nextElementSibling;
      if (!sib) return;
      if (dir < 0) list.insertBefore(li, sib); else list.insertBefore(sib, li);
      clearMarks(); s.focus();
    }
    list.addEventListener('click', function (e) {
      var mv = e.target.closest('[data-mv]');
      var s = e.target.closest('.ef-strip');
      if (!s) return;
      if (mv) { e.stopPropagation(); move(s, +mv.getAttribute('data-mv')); return; }
      if (!sel) select(s);
      else if (sel === s) select(null);
      else { swap(sel, s); select(null); }
    });
    list.addEventListener('keydown', function (e) {
      var s = e.target.closest('.ef-strip');
      if (!s || e.target !== s) return;
      if (e.key === 'ArrowUp') { e.preventDefault(); move(s, -1); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); move(s, 1); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); s.click(); }
    });
    // mouse drag and drop (touch uses tap to swap)
    items().forEach(function (li) {
      li.draggable = true;
      li.addEventListener('dragstart', function (e) { li.classList.add('drag'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', ''); } catch (x) {} });
      li.addEventListener('dragend', function () { li.classList.remove('drag'); clearMarks(); });
      li.addEventListener('dragover', function (e) {
        e.preventDefault();
        var dragging = list.querySelector('li.drag');
        if (!dragging || dragging === li) return;
        var r = li.getBoundingClientRect();
        list.insertBefore(dragging, (e.clientY - r.top) > r.height / 2 ? li.nextSibling : li);
      });
    });
    box.querySelector('[data-ef-check]').addEventListener('click', function () {
      var right = 0, all = items();
      all.forEach(function (li, i) {
        var s = li.querySelector('.ef-strip');
        var ok = +s.getAttribute('data-a') === i;
        s.classList.toggle('ok', ok); s.classList.toggle('no', !ok);
        if (ok) right++;
      });
      if (right === all.length) {
        msg.textContent = 'All in order. Well done!'; msg.classList.add('win');
        built.textContent = all.map(function (li) { return txt(li.querySelector('.ef-strip > span:nth-child(2)')); }).join(' ');
        built.hidden = false;
      } else {
        msg.textContent = right + ' of ' + all.length + ' in the right place. Swap the orange ones.';
      }
    });
    box.querySelector('[data-ef-reset]').addEventListener('click', function () {
      shuffle(items()).forEach(function (li) { list.appendChild(li); });
      select(null); clearMarks();
    });
  }

  function initSort(box) {
    var pool = box.querySelector('.ef-pool');
    var bins = $$('.ef-bin', box);
    var msg = box.querySelector('.ef-act-msg');
    var start = $$('.ef-strip', pool);
    var sel = null;
    function clearMarks() {
      $$('.ef-strip', box).forEach(function (s) { s.classList.remove('ok', 'no'); });
      msg.textContent = ''; msg.classList.remove('win');
    }
    function select(s) {
      if (sel) sel.classList.remove('sel');
      sel = s; if (s) s.classList.add('sel');
      bins.forEach(function (b) { b.classList.toggle('armed', !!s); });
    }
    function place(target) {
      if (!sel) return;
      target.appendChild(sel); select(null); clearMarks();
    }
    box.addEventListener('click', function (e) {
      var s = e.target.closest('.ef-strip');
      if (s && box.contains(s)) {
        e.stopPropagation();
        if (sel === s) { select(null); return; }
        if (sel && s.parentNode !== pool) { place(s.parentNode); return; }
        select(s); return;
      }
      var b = e.target.closest('.ef-bin');
      if (b) { place(b); return; }
      if (e.target.closest('.ef-pool') && sel) place(pool);
    });
    bins.forEach(function (b) {
      b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); place(b); } });
    });
    // mouse drag and drop
    start.forEach(function (s) {
      s.draggable = true;
      s.addEventListener('dragstart', function (e) { select(s); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', ''); } catch (x) {} });
    });
    bins.concat([pool]).forEach(function (t) {
      t.addEventListener('dragover', function (e) { if (sel) e.preventDefault(); });
      t.addEventListener('drop', function (e) { e.preventDefault(); place(t); });
    });
    box.querySelector('[data-ef-check]').addEventListener('click', function () {
      var right = 0, placed = 0;
      bins.forEach(function (b) {
        $$('.ef-strip', b).forEach(function (s) {
          placed++;
          var ok = s.getAttribute('data-a') === b.getAttribute('data-g');
          s.classList.toggle('ok', ok); s.classList.toggle('no', !ok);
          if (ok) right++;
        });
      });
      var left = start.length - placed;
      if (right === start.length) { msg.textContent = 'All sorted correctly. Well done!'; msg.classList.add('win'); }
      else if (left) { msg.textContent = right + ' correct so far. ' + left + ' card' + (left > 1 ? 's' : '') + ' still to sort.'; }
      else { msg.textContent = right + ' of ' + start.length + ' correct. Move the orange cards.'; }
    });
    box.querySelector('[data-ef-reset]').addEventListener('click', function () {
      shuffle(start.slice()).forEach(function (s) { pool.appendChild(s); });
      select(null); clearMarks();
    });
  }
  $$('[data-ef-act]').forEach(function (box) {
    if (box.getAttribute('data-ef-act') === 'order') initOrder(box); else initSort(box);
  });

  /* ── page builder ───────────────────────────────────────────────────────────────────────────── */
  var page = d.querySelector('[data-ef-page]');
  if (!page) return;
  var controls = d.getElementById('ef-controls');
  controls.hidden = false;
  $$('[data-ef-print], [data-ef-link], [data-ef-copyall]', page).forEach(function (b) { b.hidden = false; });

  var q = new URLSearchParams(location.search);
  var state = {
    subj: q.get('subject') === 'maths' ? 'maths' : 'science',
    crit: (q.get('criterion') || '').toUpperCase().replace(/[^A-D]/g, '').slice(0, 1),
    term: (q.get('term') || '').replace(/[^a-z-]/g, ''),
    tier: (q.get('tier') || '').replace(/[^1-3]/g, '').slice(0, 1)
  };
  if (!state.term && q.get('all') !== '1') state.term = state.crit ? 'x' : 'explain'; // 'x': the first term of that criterion
  var cards = $$('.ef-card', page);
  var termChips = $$('[data-term]', controls);
  var count = d.getElementById('ef-count');
  var empty = d.getElementById('ef-empty');

  function has(el, subj, crit) {
    var v = (el.getAttribute('data-' + subj) || '').split(' ').filter(Boolean);
    return crit ? v.indexOf(crit) >= 0 : v.length > 0;
  }
  function press(group, attr, val) {
    $$('[' + attr + ']', group).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute(attr) === val ? 'true' : 'false'); });
  }
  function apply(push) {
    // criterion chips for this subject
    $$('[data-crit]', controls).forEach(function (b) {
      var f = b.getAttribute('data-for');
      if (f) b.hidden = f !== state.subj;
    });
    press(controls.querySelector('.ef-seg'), 'data-subj', state.subj);
    $$('[data-crit]', controls).forEach(function (b) {
      var on = b.getAttribute('data-crit') === state.crit && (!b.getAttribute('data-for') || b.getAttribute('data-for') === state.subj);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    // term chips
    var termOk = false;
    termChips.forEach(function (b) {
      var id = b.getAttribute('data-term');
      if (!id) return;
      var show = has(b, state.subj, state.crit);
      b.hidden = !show;
      if (show && id === state.term) termOk = true;
    });
    // one card at a time: a term that does not fit the subject or criterion gives way to the first that does
    if (!termOk && state.term) { var first = termChips.filter(function (b) { return b.getAttribute('data-term') && !b.hidden; })[0]; state.term = first ? first.getAttribute('data-term') : ''; }
    press(controls, 'data-term', state.term);
    press(controls.querySelector('.ef-tierpick'), 'data-tier', state.tier);
    // cards
    var n = 0;
    cards.forEach(function (c) {
      var show = has(c, state.subj, state.crit) && (!state.term || c.getAttribute('data-term') === state.term);
      c.hidden = !show;
      if (!show) return;
      n++;
      setTier(c, state.tier);
      var models = $$('.ef-model', c);
      var mine = models.filter(function (m) { return m.getAttribute('data-subject') === state.subj; });
      models.forEach(function (m) { m.hidden = mine.length > 0 && mine.indexOf(m) < 0; });
      $$('.ef-tag', c).forEach(function (t) { t.classList.toggle('is-other', t.getAttribute('data-subj') !== state.subj); });
    });
    // writing genres follow the support level
    $$('.ef-genre', page).forEach(function (g) {
      setTier(g, state.tier);
    });
    empty.hidden = n > 0;
    var critName = '';
    if (state.crit) {
      var cb = controls.querySelector('[data-crit="' + state.crit + '"][data-for="' + state.subj + '"]');
      critName = cb ? ' for Criterion ' + state.crit + ' (' + txt(cb).replace(/^[A-D]/, '') + ')' : '';
    }
    count.innerHTML = '<strong>' + n + '</strong> command term' + (n === 1 ? '' : 's') + ' in ' +
      (state.subj === 'maths' ? 'Maths' : 'Science') + critName;
    if (push !== false && history.replaceState) {
      var p = new URLSearchParams();
      if (state.subj !== 'science') p.set('subject', state.subj);
      if (state.crit) p.set('criterion', state.crit);
      if (state.term) p.set('term', state.term);
      if (!state.term) p.set('all', '1');
      if (state.tier) p.set('tier', state.tier);
      var s = p.toString();
      history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash);
    }
  }
  controls.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-subj')) { state.subj = b.getAttribute('data-subj'); state.crit = ''; }
    else if (b.hasAttribute('data-crit')) { state.crit = b.getAttribute('data-crit'); }
    else if (b.hasAttribute('data-term')) {
      state.term = b.getAttribute('data-term');
      if (state.term) {
        var card = d.getElementById('term-' + state.term);
        apply();
        if (card && card.getBoundingClientRect().top > window.innerHeight * 0.8) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    else if (b.hasAttribute('data-tier')) { state.tier = b.getAttribute('data-tier'); }
    else return;
    apply();
  });

  // print, copy all, share
  function printWith(cls, card) {
    d.body.classList.add(cls);
    if (card) card.classList.add('ef-printing');
    var undo = function () {
      d.body.classList.remove(cls);
      if (card) card.classList.remove('ef-printing');
      window.removeEventListener('afterprint', undo);
    };
    window.addEventListener('afterprint', undo);
    window.print();
    setTimeout(undo, 1500);
  }
  page.addEventListener('click', function (e) {
    var p = e.target.closest('[data-ef-print]');
    if (p) {
      if (p.getAttribute('data-ef-print') === 'one') printWith('ef-print-one', p.closest('.ef-card'));
      else printWith('ef-print-cards');
      return;
    }
    var ca = e.target.closest('[data-ef-copyall]');
    if (ca) { copyText(framesText(ca.closest('.ef-card')), ca); return; }
    var l = e.target.closest('[data-ef-link]');
    if (l) { copyText(location.href, l); }
  });

  if (location.hash && /^#term-/.test(location.hash)) {
    var id = location.hash.slice(6);
    var c = d.getElementById('term-' + id);
    if (c) { state.term = id; state.subj = has(c, state.subj) ? state.subj : (has(c, 'maths') ? 'maths' : 'science'); }
  }
  apply(false);
})();
