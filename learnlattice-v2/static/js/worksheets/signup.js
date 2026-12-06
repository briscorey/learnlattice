/* Worksheet sign-up forms (layouts/partials/worksheets/signup-form.html). The form itself posts straight to
   Buttondown in a new tab; this only updates THIS tab afterwards: it goes to the form's data-next page (the
   download), or, with no data-next, swaps the form for a short thank-you. First-party, no network requests,
   nothing stored. Without JavaScript the form and the plain download links still work. */
document.querySelectorAll('[data-wso-form]').forEach(function (f) {
  f.addEventListener('submit', function () {
    var next = f.getAttribute('data-next');
    setTimeout(function () {
      if (next && next.charAt(0) === '/') { location.href = next; return; }
      var p = document.createElement('p');
      p.className = 'wso-done'; p.setAttribute('role', 'status'); p.tabIndex = -1;
      p.innerHTML = '<b>Thank you, you are on the list.</b> Buttondown opened in a new tab: confirm your email there or from your inbox.';
      f.replaceWith(p); p.focus();
    }, 400);
  });
});
