// About-page caption ticker (under the bio photo): scrolls a random caption
// right-to-left, then moves on to the next one. Captions come from js/captions.js.
(function () {
  var screen = document.getElementById('caption-ticker');
  var captions = (window.EJ_CAPTIONS || []).filter(Boolean);
  if (!screen || !captions.length) return;

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SPEED = 80;          // px per second
  var queue = [];
  var last = '';
  var anim = null;
  var stopped = false;

  // "Bag" shuffle: every caption shows once (random order) before any repeats.
  function nextCaption() {
    if (!queue.length) {
      queue = captions.slice();
      for (var i = queue.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = queue[i]; queue[i] = queue[j]; queue[j] = t;
      }
      if (queue[queue.length - 1] === last && queue.length > 1) queue.unshift(queue.pop());
    }
    last = queue.pop();
    return last;
  }

  var span = document.createElement('span');
  span.className = 'ticker-text';
  screen.appendChild(span);

  function playScroll() {
    if (stopped) return;
    span.textContent = nextCaption();
    var sw = screen.clientWidth, tw = span.offsetWidth;
    var dist = sw + tw;
    anim = span.animate(
      [{ transform: 'translateX(' + sw + 'px)' }, { transform: 'translateX(' + (-tw) + 'px)' }],
      { duration: (dist / SPEED) * 1000, easing: 'linear', fill: 'forwards' }
    );
    anim.onfinish = function () { setTimeout(playScroll, 500); };
  }

  function playStatic() {
    if (stopped) return;
    span.classList.add('ticker-text-static');
    span.textContent = nextCaption();
    span.style.opacity = 1;
    setTimeout(function () {
      span.style.opacity = 0;
      setTimeout(playStatic, 500);
    }, 6500);
  }

  // Hover / focus pauses the scroll so a caption can actually be read.
  screen.addEventListener('mouseenter', function () { if (anim) anim.pause(); });
  screen.addEventListener('mouseleave', function () { if (anim) anim.play(); });

  if (reduce) playStatic(); else playScroll();
})();
