/*
  Marks the page with html.sb-classic when scrollbars take room of their own (Windows, or a Mac
  set to "always show"); the scrollbar styles in css/base.css apply only then. Styling them where
  they overlay the page and hide by themselves would change that: any ::-webkit-scrollbar rule
  turns them into permanent ones. Loaded in <head>, so the width is right from the first paint.
  Without this script the browser's own bars stay, dark or light by color-scheme.
*/
(function () {
  var root = document.documentElement;
  function check() {
    var box = document.createElement("div");
    box.setAttribute("aria-hidden", "true");
    box.style.cssText = "position:absolute;top:-200px;left:0;width:60px;height:60px;overflow:scroll";
    root.classList.remove("sb-classic"); // measure the system's own bar, not ours
    root.appendChild(box);
    var classic = box.offsetWidth - box.clientWidth > 0;
    root.removeChild(box);
    root.classList.toggle("sb-classic", classic);
  }
  check();
  window.addEventListener("focus", check); // back from the system settings
})();
