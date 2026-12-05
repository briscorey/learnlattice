// Free rubric pack: after the Buttondown form submits (in a new tab), reveal the download on this page.
document.querySelectorAll('[data-rp-form]').forEach(function (f) {
  f.addEventListener('submit', function () {
    var card = f.closest('.rp-card'); if (!card) return;
    setTimeout(function () {
      f.hidden = true;
      var fine = card.querySelector('.rp-fine'); if (fine) fine.hidden = true;
      var done = card.querySelector('.rp-done'); if (done) { done.hidden = false; var a = done.querySelector('a'); if (a) a.focus(); }
    }, 300);
  });
});
