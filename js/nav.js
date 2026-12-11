document.addEventListener("DOMContentLoaded", function () {
  var nav = document.querySelector(".site-nav");
  var toggle = document.querySelector(".nav-toggle");

  if (!nav || !toggle) {
    return;
  }

  toggle.addEventListener("click", function () {
    var isOpen = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });

  // phones: the blurred layer behind the open menu (css/mobile.css); a tap on it closes
  var scrim = document.createElement("div");
  scrim.className = "nav-scrim";
  scrim.setAttribute("aria-hidden", "true");
  nav.parentNode.insertBefore(scrim, nav.nextSibling);

  function closeMenu() {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  }
  scrim.addEventListener("click", closeMenu);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("is-open")) closeMenu();
  });

  initNavPopups();
  initSectionSpy();
  splitColophon();
});

/*
  Home: the header marks Case Studies, About Me (Experience) or Feedbacks while that section holds the middle of the
  screen under the header, and nothing elsewhere. (About and the case pages carry
  aria-current in their HTML.) To keep it from flickering on a boundary, a section has to
  reach 24px past the middle to take over, and keeps the mark until it is 24px beyond it.
*/
function initSectionSpy() {
  if (!document.body.classList.contains("page-home")) return;
  var header = document.querySelector(".site-nav");
  var items = [
    ["case-studies", '[href$="#case-studies"]'],
    ["experience", '[href="about"]'], // Experience is the short version of About Me
    ["feedbacks", '[href$="#feedbacks"]']
  ]
    .map(function (pair) {
      return { section: document.getElementById(pair[0]), link: header.querySelector(".nav-links__link" + pair[1]) };
    })
    .filter(function (item) {
      return item.section && item.link;
    });
  var HOLD = 24;
  var current = null;
  var frame = 0;

  function update() {
    frame = 0;
    // a header popup borrows the reviews out of the page: keep the mark as it was
    if (document.documentElement.classList.contains("nav-popup-open")) return;
    var middle = (header.getBoundingClientRect().bottom + window.innerHeight) / 2;
    var next = null;
    items.forEach(function (item) {
      var box = item.section.getBoundingClientRect();
      var slack = item === current ? -HOLD : HOLD;
      if (box.top + slack <= middle && box.bottom - slack > middle) next = item;
    });
    if (next === current) return;
    if (current) current.link.removeAttribute("aria-current");
    if (next) next.link.setAttribute("aria-current", "location");
    current = next;
  }

  function schedule() {
    if (!frame) frame = window.requestAnimationFrame(update);
  }
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  window.addEventListener("load", schedule);
  window.addEventListener("pageshow", schedule);
  update();
}

/*
  Below 1024px "Built with Claude Code" takes a line of its own (mobile review round 2).
  Done here, and only there, so that the desktop footer stays exactly as it was: split into
  pieces in the page itself, its letters were laid out a fraction of a pixel differently.
*/
function splitColophon() {
  var narrow = window.matchMedia("(max-width: 1023px)");
  function split() {
    var line = document.querySelector(".site-footer__colophon");
    if (!narrow.matches || !line || line.children.length) return;
    var parts = line.textContent.split(/\s*\u00b7\s*/);
    if (parts.length !== 2) return;
    line.textContent = "";
    [["site-footer__made", parts[0]], ["site-footer__dot", " \u00b7 "], ["site-footer__claude", parts[1]]].forEach(function (piece) {
      var span = document.createElement("span");
      span.className = piece[0];
      span.textContent = piece[1];
      line.appendChild(span);
    });
  }
  split();
  if (narrow.addEventListener) narrow.addEventListener("change", split);
}

/*
  Mobile "back to home" chevron (.nav-back, case-study pages only) —
  per Roman: hitting back from a case study should return Home to the
  exact scroll position it was at before, not the top. A plain
  href="index.html" is a fresh forward navigation (browser reports its
  performance-entry type as "navigate"), which js/home-scroll-restore.js
  can't tell apart from a first-time visit — so prefer a genuine
  history.back() when it's safe to assume that goes to Home (same-origin
  referrer, real history to go back to), which the browser reports as
  "back_forward" and lets that script restore correctly. Falls back to
  the plain href for direct/bookmarked visits with no useful history.
*/
document.addEventListener("DOMContentLoaded", function () {
  var navBack = document.querySelector(".nav-back");
  if (!navBack) return;

  navBack.addEventListener("click", function (e) {
    var cameFromSameOrigin =
      document.referrer && document.referrer.indexOf(location.origin) === 0;
    if (cameFromSameOrigin && window.history.length > 1) {
      e.preventDefault();
      history.back();
    }
  });
});

/*
  Nav popups (Case Studies / Feedbacks) — added 2026-09-12, per Roman:
  clicking either link in the header, on ANY page, opens a popup on top
  of the current page instead of navigating/scrolling away.

  - Case Studies: reads the 5 real case cards from index.html (fetched
    if we're not already on it) so this never drifts out of sync with
    Home's actual content — no separate hardcoded list to maintain.
  - Feedbacks: relocates the page's own .reviews-heading/.reviews-carousel
    into the popup (and back on close) so it's the exact same instance
    reviews.js already drives — same dots, same arrows, same reviews —
    then auto-advances it every 7s via the existing "next" button.
*/
function initNavPopups() {
  var FEEDBACK_INTERVAL_MS = 7000;
  var overlay = null;
  var feedbackTimer = null;
  var relocated = null; // { el, parent, next }[]
  var scrollBefore = 0; // where the page was before blocks were lent to a popup
  var activeLink = null;

  function setActiveLink(link) {
    if (activeLink) activeLink.classList.remove("is-active");
    activeLink = link;
    if (activeLink) activeLink.classList.add("is-active");
    // while a popup is open its link is the only one marked (css/nav.css)
    document.querySelector(".site-nav").classList.toggle("shows-popup", !!activeLink);
  }

  function isHomePage() {
    var path = window.location.pathname;
    return path === "/" || /(^|\/)index\.html$/.test(path);
  }

  function closePopup() {
    if (feedbackTimer) {
      clearInterval(feedbackTimer);
      feedbackTimer = null;
    }
    var returned = !!relocated;
    if (relocated) {
      relocated.forEach(function (item) {
        item.parent.insertBefore(item.el, item.next);
      });
      relocated = null;
    }
    if (overlay) {
      overlay.remove();
      overlay = null;
    }
    document.documentElement.classList.remove("nav-popup-open");
    // while the reviews were away the page was shorter, which moves a reader who was
    // near the bottom: put them back
    if (returned) window.scrollTo({ top: scrollBefore, behavior: "instant" });
    document.removeEventListener("keydown", onKeydown);
    setActiveLink(null);
  }

  function onKeydown(e) {
    if (e.key === "Escape") closePopup();
  }

  function buildShell() {
    overlay = document.createElement("div");
    overlay.className = "nav-popup-overlay";
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) closePopup();
    });

    var panel = document.createElement("div");
    panel.className = "nav-popup";

    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "nav-popup__close";
    closeBtn.setAttribute("aria-label", "Close");
    closeBtn.innerHTML =
      '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2 2L14 14M14 2L2 14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
    closeBtn.addEventListener("click", closePopup);
    panel.appendChild(closeBtn);

    var content = document.createElement("div");
    content.className = "nav-popup__body";
    panel.appendChild(content);

    overlay.appendChild(panel);
    document.body.appendChild(overlay);
    document.documentElement.classList.add("nav-popup-open");
    document.addEventListener("keydown", onKeydown);
    return content;
  }

  function renderCaseCard(card) {
    var title = card.querySelector(".case-card__title");
    var link = card.querySelector(".case-card__link");
    if (!title || !link) return null;

    var desc = card.querySelector(".case-card__description");
    var media = card.querySelector(".case-card__media");

    var a = document.createElement("a");
    a.className = "nav-popup-case";
    a.href = link.getAttribute("href");

    if (media) {
      // Some cards (Uniqkey) compose their thumbnail from more than one
      // absolutely-positioned/percentage-sized layer (glow + dashboard
      // screenshot + laptop frame) rather than a single flattened
      // image — cloning the whole .case-card__media node reuses that
      // exact composite via the same CSS classes (already loaded via
      // home.css on every page) instead of grabbing just one layer and
      // showing an incomplete/wrong picture.
      var mediaWrap = document.createElement("div");
      mediaWrap.className = "nav-popup-case__media";
      mediaWrap.appendChild(media.cloneNode(true));
      a.appendChild(mediaWrap);
    }

    var titleEl = document.createElement("p");
    titleEl.className = "nav-popup-case__title";
    titleEl.textContent = title.textContent.trim();
    a.appendChild(titleEl);

    if (desc) {
      var descEl = document.createElement("p");
      descEl.className = "nav-popup-case__desc";
      descEl.textContent = desc.textContent.trim();
      a.appendChild(descEl);
    }

    return a;
  }

  function openCasesPopup() {
    var content = buildShell();
    // marks the panel for the cursor glow (js/card-motion.js) and the purple item tint
    content.parentNode.className += " nav-popup--cases";
    var heading = document.createElement("h2");
    heading.className = "h2-section nav-popup__heading";
    heading.textContent = "Case Studies:";
    content.appendChild(heading);

    var grid = document.createElement("div");
    grid.className = "nav-popup__cases-grid";
    content.appendChild(grid);

    function populate(doc) {
      var cards = doc.querySelectorAll(".case-card");
      cards.forEach(function (card) {
        var el = renderCaseCard(card);
        if (el) grid.appendChild(el);
      });
    }

    if (isHomePage()) {
      populate(document);
    } else {
      fetch("index.html")
        .then(function (res) {
          return res.text();
        })
        .then(function (html) {
          var doc = new DOMParser().parseFromString(html, "text/html");
          populate(doc);
        })
        .catch(function () {
          grid.textContent = "Couldn't load case studies right now.";
        });
    }
  }

  /*
    Contact popup — added 2026-09-15, per Roman: "Contact Me" should
    offer a real choice of channel instead of silently just being a
    LinkedIn link, so the label matches what actually happens on
    click. Triggered from every [data-popup="contact"] element on the
    page (Hero, the bottom CTA section — replacing the old dead-ish
    "Book a Call" — and the mobile menu's own Contact Me button), not
    just one fixed header link, so this builds its own shell each time
    rather than relocating existing DOM like openFeedbacksPopup does.
  */
  function openContactPopup() {
    var content = buildShell();
    content.className += " nav-popup__contact-wrap";

    var heading = document.createElement("h2");
    heading.className = "h2-section nav-popup__heading";
    heading.textContent = "Contact Me:";
    content.appendChild(heading);

    var list = document.createElement("div");
    list.className = "nav-popup__contact";
    content.appendChild(list);

    var channels = [
      {
        href: "https://www.linkedin.com/in/romsvid/",
        icon: "assets/icons/social-linkedin.svg",
        title: "LinkedIn",
        desc: "My\u00a0full experience, projects and\u00a0recommendations.",
        external: true,
        primary: true,
      },
      {
        href: "https://t.me/Rmsddddd",
        icon: "assets/icons/social-telegram.svg",
        title: "Telegram",
        desc: "Fastest way\u00a0to\u00a0reach me\u00a0directly.",
        external: true,
      },
      {
        href: "mailto:svidddrommm25@gmail.com",
        icon: "assets/icons/social-email.svg",
        title: "Email",
        desc: "svidddrommm25@gmail.com",
        external: false,
      },
    ];

    channels.forEach(function (channel) {
      var a = document.createElement("a");
      a.className =
        "nav-popup-contact-link" +
        (channel.primary ? " nav-popup-contact-link--primary" : "");
      a.href = channel.href;
      if (channel.external) {
        a.target = "_blank";
        a.rel = "noopener";
      }
      // Closes the popup on click too — the destination opens in its
      // own tab (LinkedIn/Telegram) or hands off to the OS mail client
      // (Email), so there's nothing left for the popup to do here.
      a.addEventListener("click", closePopup);

      var iconWrap = document.createElement("div");
      iconWrap.className = "nav-popup-contact-link__icon";
      var img = document.createElement("img");
      img.loading = "lazy";
      img.src = channel.icon;
      img.alt = "";
      iconWrap.appendChild(img);
      a.appendChild(iconWrap);

      var body = document.createElement("div");
      body.className = "nav-popup-contact-link__body";
      var title = document.createElement("p");
      title.className = "nav-popup-contact-link__title";
      title.textContent = channel.title;
      var desc = document.createElement("p");
      desc.className = "nav-popup-contact-link__desc";
      desc.textContent = channel.desc;
      body.appendChild(title);
      body.appendChild(desc);
      a.appendChild(body);

      list.appendChild(a);
    });
  }

  function openFeedbacksPopup() {
    var heading = document.querySelector(".reviews-heading");
    var carousel = document.querySelector(".reviews-carousel");
    var progress = document.querySelector(".reviews-progress");
    if (!heading || !carousel) return;

    scrollBefore = window.pageYOffset;
    var content = buildShell();
    content.className += " nav-popup__feedback";
    // the same cursor glow as in the Case Studies popup (js/card-motion.js)
    content.parentNode.className += " nav-popup--feedbacks";

    relocated = [
      { el: heading, parent: heading.parentNode, next: heading.nextSibling },
      { el: carousel, parent: carousel.parentNode, next: carousel.nextSibling },
    ];
    content.appendChild(heading);
    content.appendChild(carousel);
    // .reviews-progress (the dot segments) is a sibling of .reviews-carousel
    // in the markup, not nested inside it — move it too.
    if (progress) {
      relocated.push({
        el: progress,
        parent: progress.parentNode,
        next: progress.nextSibling,
      });
      content.appendChild(progress);
    }

    var nextBtn = carousel.querySelector(".reviews-arrow--next");
    if (nextBtn) {
      feedbackTimer = setInterval(function () {
        nextBtn.click();
      }, FEEDBACK_INTERVAL_MS);
    }
  }

  function closeMobileMenu() {
    var nav = document.querySelector(".site-nav");
    var toggle = document.querySelector(".nav-toggle");
    if (nav && nav.classList.contains("is-open")) {
      nav.classList.remove("is-open");
      if (toggle) toggle.setAttribute("aria-expanded", "false");
    }
  }

  document.querySelectorAll(".nav-links__link").forEach(function (link) {
    var href = link.getAttribute("href") || "";
    if (/#case-studies$/.test(href)) {
      link.addEventListener("click", function (e) {
        e.preventDefault();
        // Already open via this same button: no-op, per Roman — the
        // button's active state is the only feedback needed.
        if (link === activeLink) return;
        closeMobileMenu();
        // Defensive: switching straight from one popup to another
        // (e.g. Cases open, then Feedbacks clicked) previously left
        // the first overlay's DOM behind since buildShell() always
        // appends a fresh one — close whatever's open first.
        closePopup();
        openCasesPopup();
        setActiveLink(link);
      });
    } else if (/#feedbacks$/.test(href)) {
      link.addEventListener("click", function (e) {
        e.preventDefault();
        if (link === activeLink) return;
        closeMobileMenu();
        closePopup();
        openFeedbacksPopup();
        setActiveLink(link);
      });
    }
  });

  // Contact popup — every [data-popup="contact"] trigger site-wide
  // (Hero, the bottom CTA section, the mobile menu's own button), not
  // just one header link, so it isn't part of the .nav-links__link
  // active-state loop above.
  document.querySelectorAll('[data-popup="contact"]').forEach(function (trigger) {
    trigger.addEventListener("click", function (e) {
      e.preventDefault();
      closeMobileMenu();
      closePopup();
      openContactPopup();
    });
  });
}

/*
  Below 1024px a keyboard-focused element must not sit under the header (or the case nav). The
  browser centres a tall element such as a card link, which left its top under the bars.
*/
document.addEventListener("focusin", function (event) {
  var target = event.target;
  if (!window.matchMedia("(max-width: 1023px)").matches) return;
  if (!target.matches || !target.matches(":focus-visible") || !target.closest("main, .site-footer")) return;
  if (target.closest(".case-nav")) return;
  window.requestAnimationFrame(function () {
    window.requestAnimationFrame(function () {
      // already on to the next one (Tab held down): leave the page alone
      if (document.activeElement !== target) return;
      var bars = 0;
      document.querySelectorAll(".site-nav, .case-nav").forEach(function (bar) {
        var box = bar.getBoundingClientRect();
        if (getComputedStyle(bar).visibility !== "hidden" && box.top < 80) bars = Math.max(bars, box.bottom);
      });
      // where it will be once its block has finished rising into place (css/reveal.css)
      var top = target.getBoundingClientRect().top;
      for (var block = target; block; block = block.parentElement) {
        if (!block.classList.contains("reveal-init")) continue;
        var moved = getComputedStyle(block).transform;
        if (moved && moved !== "none") top -= new DOMMatrix(moved).m42;
      }
      if (top < bars + 4) window.scrollBy({ top: top - bars - 16, behavior: "instant" });
    });
  });
});
