// Microsoft Clarity, on every page.
// Not loaded on a local server, or in a browser marked with ?me=1 (?me=0 turns it back on).
(function () {
  var url = new URL(location.href);
  var me = url.searchParams.get("me");
  var off = me === "1"; // holds for this page even if storage is blocked
  try {
    if (me === "1") localStorage.setItem("clarity-off", "1");
    if (me === "0") localStorage.removeItem("clarity-off");
    off = off || localStorage.getItem("clarity-off") === "1";
  } catch (e) { /* storage blocked */ }

  if (me !== null) {
    url.searchParams.delete("me");
    history.replaceState(history.state, "", url.pathname + url.search + url.hash);
  }
  if (off || location.hostname === "localhost" || location.hostname === "127.0.0.1") return;

  (function(c,l,a,r,i,t,y){
      c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
      t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
      y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
  })(window, document, "clarity", "script", "yk9nw8fhah");
})();

// Clarity events: any link or button with data-event="name", and the CV button in the header.
// Without Clarity (localhost, ?me=1, blocked) nothing happens.
window.siteEvent = function (name) {
  try {
    if (typeof window.clarity === "function") window.clarity("event", name);
  } catch (e) { /* never break a click */ }
};
document.addEventListener("click", function (ev) {
  var el = ev.target.closest && ev.target.closest("[data-event], .site-nav .nav-cta:not(.nav-cta--contact)");
  if (el) window.siteEvent(el.getAttribute("data-event") || "cv_click_header");
});
