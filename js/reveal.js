/*
  Reusable scroll-reveal driver. Pairs with css/reveal.css.

  - [data-reveal] elements fade+rise in once, the first time they enter
    the viewport, then are left alone (no replay on scroll-back).
  - [data-reveal-group] elements: each direct child is treated the same
    way, staggered left-to-right by DOM order via --reveal-index (read by
    reveal.css's transition-delay). Override the stagger amount with
    data-reveal-stagger="150" (ms) on the group.
  - Respects prefers-reduced-motion: reduce by never touching opacity/
    transform at all — matched elements stay in their normal, fully
    visible, static state.
*/
(function () {
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;
  // a phone on its side: so little fits that a hero never showed 15% of itself and the first
  // screen stayed blank. Nothing waits to be revealed there (css/mobile.css: no full screens)
  if (window.matchMedia('(max-height: 430px)').matches) return;
  // Home on desktop runs its own scroll scenario (js/home-scroll.js): no second reveal on top
  if (document.documentElement.classList.contains('hm-slides')) return;

  var targets = [];

  document.querySelectorAll('[data-reveal-group]').forEach(function (group) {
    var stagger = group.getAttribute('data-reveal-stagger') || '120';
    group.style.setProperty('--reveal-stagger', stagger + 'ms');
    Array.prototype.forEach.call(group.children, function (child, i) {
      child.style.setProperty('--reveal-index', i);
      targets.push(child);
    });
  });

  document.querySelectorAll('[data-reveal]').forEach(function (el) {
    targets.push(el);
  });

  if (!targets.length) return;

  if (!('IntersectionObserver' in window)) {
    // No observer support: skip the animation, leave content visible.
    return;
  }

  // phones and tablets: a tall block must not wait for 15% of itself (on a 1800px block that is
  // most of half a screen, all of it blank): 80px of it are enough there
  var narrow = window.matchMedia('(max-width: 1023px)').matches;

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && (!narrow || entry.intersectionRatio >= 0.15 || entry.intersectionRect.height >= 80)) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: narrow ? [0, 0.01, 0.02, 0.03, 0.05, 0.08, 0.11, 0.15] : 0.15, rootMargin: '0px 0px -10% 0px' }
  );

  targets.forEach(function (el) {
    el.classList.add('reveal-init');
    observer.observe(el);
  });

  // what is already on the first screen (40px of it or more) must not wait for a scroll: in the
  // bottom 10% of the window the observer never fired, and a block on About stayed invisible.
  // Two frames later, so the fade still plays
  window.requestAnimationFrame(function () {
    window.requestAnimationFrame(function () {
      targets.forEach(function (el) {
        var box = el.getBoundingClientRect();
        // a waiting block is drawn 28px lower than its place (css/reveal.css)
        if (window.pageYOffset > 0 || !box.height || box.top < 0 || box.top - 28 > window.innerHeight - 40) return;
        el.classList.add('is-revealed');
        observer.unobserve(el);
      });
    });
  });

  // keyboard focus must never land on something still invisible (a control near the bottom
  // edge is focused without scrolling, so the observer would not fire for it)
  document.addEventListener('focusin', function (event) {
    for (var el = event.target; el && el.classList; el = el.parentElement) {
      if (el.classList.contains('reveal-init') && !el.classList.contains('is-revealed')) {
        el.classList.add('is-revealed');
        observer.unobserve(el);
      }
    }
  });
})();
