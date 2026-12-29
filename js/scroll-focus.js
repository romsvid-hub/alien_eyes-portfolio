/*
  Rows of screens that scroll sideways can be reached with Tab and scrolled with the arrow
  keys (WCAG 2.1.1). Only while a row really scrolls: otherwise it is not a tab stop.
*/
(function () {
  var rows = [].slice.call(document.querySelectorAll("[data-zoom-set], [data-m-scrollx]"));

  function update() {
    rows.map(function (row) {
      return /auto|scroll/.test(getComputedStyle(row).overflowX) && row.scrollWidth > row.clientWidth + 1;
    }).forEach(function (scrolls, i) {
      var row = rows[i];
      if (scrolls === row.hasAttribute("tabindex")) return;
      if (scrolls) {
        row.tabIndex = 0;
        row.setAttribute("role", "group");
        row.setAttribute("aria-label", "Screens, scroll sideways");
      } else {
        row.removeAttribute("tabindex");
        row.removeAttribute("role");
        row.removeAttribute("aria-label");
      }
    });
  }

  var timer = 0;
  window.addEventListener("resize", function () {
    window.clearTimeout(timer);
    timer = window.setTimeout(update, 150);
  });
  window.addEventListener("load", update);
  update();
})();
