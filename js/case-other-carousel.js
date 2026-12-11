/*
  Other Screens carousel (Uniqkey case). Content transcribed from Figma
  "Copy portfolio" (fileKey DU3fuTo8QXIJ0uMcI3jh91), Page 1 canvas,
  frames "MacBook Air - 1".."MacBook Air - 6" (612:4369-612:4633) — v2,
  replacing the earlier Screen_1..6 source (2:16823-2:17136, since
  deleted from the file). Images are each frame's own "Picture N"
  sub-node, exported without the heading/description baked in.

  Single image element, swapped mid-transition rather than a real
  multi-slide track: on next/prev, the current image fades+slides out in
  the direction of travel, the src/heading/description swap while it's
  invisible, then it fades+slides in from the opposite side. Simpler than
  a two-image crossfade and looks the same. Respects
  prefers-reduced-motion by skipping the animation and swapping instantly.
*/
(function () {
  var slides = [
    {
      title: "Admin Portal – Groups",
      desc:
        "A\u00a0unified table view for\u00a0monitoring security scores and\u00a0activity across all\u00a0groups. The\u00a0toolbar enables quick management actions, and\u00a0clicking any\u00a0row\u00a0opens a\u00a0detailed view of\u00a0that group.",
      src: "assets/case-uniqkey/otherscreens-v2-1-groups.webp",
      alt: "Admin Portal group table view",
    },
    {
      title: "Admin Portal – Group details",
      desc:
        "A\u00a0detailed group view with key\u00a0metrics, member count, login usage, and\u00a0security score, organized across tabs for\u00a0easy navigation. The\u00a0same consistent layout is\u00a0applied across both groups and\u00a0employees.",
      src: "assets/case-uniqkey/otherscreens-v2-2-groupdetails.webp",
      alt: "Admin Portal group detail view",
    },
    {
      title: "Admin Portal – Data sorting",
      desc:
        "A\u00a0centralized view of\u00a0shared company logins, organized into groups and\u00a0folders for\u00a0easier access management. Structured permissions allow admins to\u00a0control visibility by\u00a0department or\u00a0role, so\u00a0employees only see\u00a0credentials relevant to\u00a0their work.",
      src: "assets/case-uniqkey/otherscreens-v2-3-datasorting.webp",
      alt: "Shared company logins, grouped by folder",
    },
    {
      title: "Mobile app",
      desc:
        "A\u00a0mobile home screen with saved logins organized into tabs and\u00a0department folders for\u00a0faster navigation. Selecting a\u00a0login opens full credentials, 2FA, sharing details, and\u00a0quick actions — giving users everything they need in\u00a0one\u00a0place.",
      src: "assets/case-uniqkey/otherscreens-v2-4-mobileapp.webp",
      alt: "Mobile app home screen with saved logins",
    },
    {
      title: "Browser extension",
      desc:
        "For\u00a0secure access to\u00a0company credentials, payments, and\u00a0notes, synchronized with the\u00a0mobile app\u00a0for\u00a0seamless authentication. The\u00a0interface enables quick login actions, secure password management, advanced filtering, and\u00a0real-time security monitoring in\u00a0a\u00a0compact, accessible workflow.",
      src: "assets/case-uniqkey/otherscreens-v2-5-browserext.webp",
      alt: "Browser extension credential list",
    },
    {
      title: "Partner Portal",
      desc:
        "A\u00a0centralized dashboard for\u00a0managing partners, organizations, and\u00a0license distribution across the\u00a0ecosystem. The\u00a0interface provides quick access to\u00a0key\u00a0metrics, detailed partner views, and\u00a0organization management — streamlining product distribution and\u00a0access control in\u00a0one\u00a0place.",
      src: "assets/case-uniqkey/otherscreens-v2-6-partnerportal.webp",
      alt: "Partner portal dashboard",
    },
  ];

  document.addEventListener("DOMContentLoaded", function () {
    var root = document.querySelector("[data-other-carousel]");
    if (!root) return;

    var titleEl = root.querySelector("[data-other-carousel-title]");
    var descEl = root.querySelector("[data-other-carousel-desc]");
    var imgEl = root.querySelector("[data-other-carousel-img]");
    var prevBtn = root.querySelector("[data-other-carousel-prev]");
    var nextBtn = root.querySelector("[data-other-carousel-next]");
    var dots = root.querySelectorAll("[data-other-carousel-dots] .case-other-carousel__dot");

    if (!titleEl || !descEl || !imgEl || !prevBtn || !nextBtn) return;

    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var current = 0;
    var animating = false;
    var OUT_MS = 280;

    function apply(index) {
      var slide = slides[index];
      titleEl.textContent = slide.title;
      descEl.textContent = slide.desc;
      imgEl.src = slide.src;
      imgEl.alt = slide.alt;
      dots.forEach(function (dot, i) {
        dot.classList.toggle("is-active", i === index);
      });
      // Title/desc were just swapped in via textContent, bypassing the
      // one-time pass nbsp-typography.js runs on load.
      if (window.applyNbspTypography) {
        window.applyNbspTypography(titleEl);
        window.applyNbspTypography(descEl);
      }
    }

    function goTo(index, direction) {
      if (animating) return;
      current = (index + slides.length) % slides.length;

      if (reduceMotion) {
        apply(current);
        return;
      }

      animating = true;
      var outClass = direction === "next" ? "is-out-next" : "is-out-prev";
      var inClass = direction === "next" ? "is-in-next" : "is-in-prev";

      imgEl.classList.add(outClass);

      window.setTimeout(function () {
        apply(current);
        imgEl.classList.remove(outClass);
        imgEl.classList.add(inClass);
        // Force layout so the browser registers the "in" starting state
        // before transitioning it away — otherwise it just snaps in.
        void imgEl.offsetWidth;
        imgEl.classList.remove(inClass);

        window.setTimeout(function () {
          animating = false;
        }, OUT_MS);
      }, OUT_MS);
    }

    prevBtn.addEventListener("click", function () {
      goTo(current - 1, "prev");
    });

    nextBtn.addEventListener("click", function () {
      goTo(current + 1, "next");
    });
  });
})();
