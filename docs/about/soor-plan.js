// The plan seen by three people: whoever ran the scan, a stranger on the internet, and a guest who is on the network.
(function () {
  'use strict';
  var part = document.getElementById('house'), bar = part && part.querySelector('.sees'), say = part && part.querySelector('.saw'); if (!bar || !say) return;
  var keys = [].slice.call(bar.querySelectorAll('button')); bar.hidden = false;
  keys.forEach(function (k) {
    k.addEventListener('click', function () {
      part.setAttribute('data-see', k.getAttribute('data-see')); say.textContent = k.getAttribute('data-say');
      keys.forEach(function (x) { x.setAttribute('aria-pressed', x === k); });
    });
  });
})();
