/*
  Home hero: a click on the card turns it over, the next click turns it back
  (styles: css/hero-flip.css). For the keyboard each side has a button that shows on focus;
  Esc turns the card back too.

  The card is one element: it turns edge-on, the sides swap, it turns on. So the tilt and glow
  (js/card-motion.js) work on both sides and the size never changes. With prefers-reduced-motion
  the sides cross-fade. The hidden side is inert.
*/
(function () {
  var card = document.querySelector(".page-home .hero-card");
  if (!card || !card.animate || !("inert" in card)) return;
  var front = card.querySelector(".hero-front");
  var back = card.querySelector(".hero-back");
  var open = card.querySelector("[data-hero-flip]");
  var title = back.querySelector(".hero-back__title");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var HALF = 200; // ms, half of the turn
  var FADE = 150;
  var busy = false;
  var flipped = false;

  open.hidden = false;
  card.classList.add("can-flip");

  // the name and the buttons of the back stand level with those of the front
  function level() {
    var name = front.querySelector(".hero-identity");
    var actions = front.querySelector(".hero-actions");
    back.style.setProperty("--hero-back-top", name.offsetTop + "px");
    back.style.setProperty("--hero-back-bottom", card.clientHeight - actions.offsetTop - actions.offsetHeight + "px");
  }

  window.addEventListener("resize", function () {
    if (flipped) level();
  });

  function swap(byKey) {
    card.classList.toggle("is-flipped", flipped);
    front.inert = flipped;
    back.inert = !flipped;
    front.removeAttribute("aria-hidden");
    if (flipped) front.setAttribute("aria-hidden", "true");
    back.setAttribute("aria-hidden", String(!flipped));
    open.setAttribute("aria-expanded", String(flipped));
    if (flipped) title.focus({ preventScroll: true });
    else if (byKey) open.focus({ preventScroll: true }); // after a click the button must not show up
  }

  function done() {
    card.classList.remove("is-fading");
    busy = false;
  }

  function turn(to, byKey) {
    if (busy || flipped === to) return;
    busy = true;
    flipped = to;
    level();
    if (to && window.siteEvent) window.siteEvent("hero_flip");

    if (reduce.matches) {
      // .hero-front and, on phones, .hero-card__body have no box to fade: their parts do
      var parts = front.querySelectorAll(".hero-card__photo, .hero-identity, .hero-title, .hero-intro, .hero-actions, .hero-flip");
      card.classList.add("is-fading");
      swap(byKey);
      if (!to) back.style.visibility = "visible";
      var ends = to ? [1, 0] : [0, 1];
      [].forEach.call(parts, function (el) {
        el.animate({ opacity: ends }, FADE);
      });
      back.animate({ opacity: ends.slice().reverse() }, FADE).onfinish = function () {
        back.style.visibility = "";
        done();
      };
      return;
    }

    var edge = "perspective(1200px) rotateX(0deg) rotateY(";
    var side = to ? 90 : -90;
    // a missing end keyframe is the card's own transform, i.e. its current tilt
    var away = card.animate([{ offset: 1, transform: edge + side + "deg)" }], { duration: HALF, easing: "ease-in", fill: "forwards" });
    away.onfinish = function () {
      swap(byKey);
      var home = card.animate([{ offset: 0, transform: edge + -side + "deg)" }], { duration: HALF, easing: "ease-out" });
      away.cancel();
      home.onfinish = done;
    };
  }

  open.addEventListener("click", function () {
    turn(true);
  });
  back.querySelector("[data-hero-flip-back]").addEventListener("click", function () {
    turn(false, true);
  });
  card.addEventListener("click", function (ev) {
    if (ev.defaultPrevented || ev.target.closest("a, button")) return;
    if (String(window.getSelection())) return; // the reader is selecting text
    turn(!flipped);
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.key !== "Escape" || !flipped || ev.defaultPrevented) return;
    var at = document.activeElement;
    // Esc belongs to an open popup or the chat first
    if (document.documentElement.classList.contains("nav-popup-open") || (at && !at.contains(card) && !card.contains(at))) return;
    turn(false, true);
  });

  // "See case studies": scroll there, then put the focus on the section's heading
  back.querySelector("[data-hero-cases]").addEventListener("click", function (ev) {
    var section = document.getElementById("case-studies");
    var heading = section && section.querySelector(".case-studies-heading");
    if (!heading) return;
    ev.preventDefault();
    heading.tabIndex = -1;
    section.scrollIntoView({ behavior: reduce.matches ? "instant" : "smooth", block: "start" });
    var last = null;
    var still = 0;
    var tries = 0;
    var wait = window.setInterval(function () {
      still = window.scrollY === last ? still + 1 : 0;
      last = window.scrollY;
      if (still < 2 && ++tries < 40) return;
      window.clearInterval(wait);
      heading.focus({ preventScroll: true });
    }, 100);
  });
})();
