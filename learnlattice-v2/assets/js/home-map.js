/* Homepage "Explore the lattice" map (layouts/partials/home/map.html, assets/css/home-map.css).
   1. The lattice comes alive when the map scrolls into view (.is-wait, then .is-in).
   2. Pointing at (or tabbing to) a place in the legend zooms the map to that place; pointing at a place on the
      map lights up its line in the legend. Leaving lets the map back out.
   No JS: the map is simply shown. Reduced motion: nothing animates and the map never zooms (the place still lights up). */
(function () {
  var sec = document.querySelector('.hm'), map = document.getElementById('hm-map');
  if (!sec || !map) return;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var places = {}, items = {}, timer = 0;
  [].forEach.call(map.querySelectorAll('.hm-place'), function (p) { places[p.dataset.place] = p; });
  [].forEach.call(sec.querySelectorAll('.hm-item'), function (a) { items[a.dataset.place] = a; });

  if (!still && 'IntersectionObserver' in window) {
    sec.classList.add('is-wait');
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      sec.classList.remove('is-wait'); sec.classList.add('is-in');
    }, { rootMargin: '0px 0px -25% 0px' });
    io.observe(map);
  }

  function light(id) {
    for (var k in places) {
      places[k].classList.toggle('is-on', k === id);
      if (items[k]) items[k].classList.toggle('is-on', k === id);
    }
  }

  function zoom(id) {
    var p = places[id], W = map.offsetWidth, H = map.offsetHeight;
    var z = W > 600 ? 1.7 : 1.5;
    var x = W / 2 - z * p.dataset.x * W, y = H / 2 - z * p.dataset.y * H;
    x = Math.min(0, Math.max(W - z * W, x)); y = Math.min(0, Math.max(H - z * H, y));   // never show past the edge
    map.classList.add('is-moving', 'is-zoomed');
    map.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) scale(' + z + ')';
    map.style.setProperty('--s', z);
  }

  function back() {
    map.classList.remove('is-zoomed');
    map.style.transform = ''; map.style.setProperty('--s', 1);
  }

  function enter(e) {
    var id = e.currentTarget.dataset.place;
    clearTimeout(timer); light(id);
    if (!still && places[id]) zoom(id);
  }
  function leave() { timer = setTimeout(function () { light(''); back(); }, 120); }

  for (var k in items) {
    items[k].addEventListener('mouseenter', enter); items[k].addEventListener('focus', enter);
    items[k].addEventListener('mouseleave', leave); items[k].addEventListener('blur', leave);
  }
  for (var j in places) {
    places[j].addEventListener('mouseenter', function (e) { clearTimeout(timer); light(e.currentTarget.dataset.place); });
    places[j].addEventListener('mouseleave', function () { if (!map.classList.contains('is-zoomed')) light(''); });
  }
  addEventListener('resize', function () { light(''); map.classList.remove('is-moving'); back(); });
})();
