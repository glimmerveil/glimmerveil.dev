// © 2026 Glimmerveil. All rights reserved.
// A sale shows itself on its first day and is gone after its last. The same dates and percent are in the shop's own
// code, which is what sets the price at checkout. With no sale on, this changes nothing.
(function () {
  var SALES = [
    { id: 'yule', name: 'Yule sale', percent: 25, from: Date.UTC(2026, 11, 20, 6), to: Date.UTC(2027, 0, 2, 6), last: 'January 1' }
  ];
  var here = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), look = here && new URLSearchParams(location.search).get('sale');
  var now = Date.now(), sale = SALES.filter(function (s) { return s.off ? false : look ? s.id === look : now >= s.from && now < s.to; })[0];
  if (!sale) return;
  document.querySelectorAll('form.buy').forEach(function (form) {
    var b = form.querySelector('button'), m = b && b.textContent.match(/\$(\d+(?:\.\d\d)?)/);
    if (!m) return;
    var cents = Math.round(Number(m[1]) * (100 - sale.percent)), cost = '$' + (cents % 100 ? (cents / 100).toFixed(2) : cents / 100);
    b.textContent = b.textContent.replace(m[0], cost);
    document.querySelectorAll('.kicker').forEach(function (k) { if (k.textContent.slice(-m[0].length) === m[0]) k.textContent = k.textContent.slice(0, -m[0].length) + cost; });
    var p = document.createElement('p');
    p.className = 'fine sale';
    p.textContent = sale.name + ': ' + cost + ' in place of ' + m[0] + ', through ' + sale.last + '. The price comes down by itself at checkout.';
    (form.closest('.actions') || form).insertAdjacentElement('afterend', p);
  });
  document.querySelectorAll('[data-sale]').forEach(function (p) {
    p.textContent = sale.name + ': ' + sale.percent + '% off Project Torch\'s full game and every pack, through ' + sale.last + '.';
    p.hidden = false;
  });
})();
