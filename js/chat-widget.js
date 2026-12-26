/*
  Portfolio chat widget: the UI only. The facts, the model key and the limits live in a
  separate backend service. The conversation is kept in sessionStorage, so it follows the
  visitor from page to page and is gone when the tab closes.
*/
(function () {
  "use strict";

  var script = document.currentScript;
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var API = LOCAL ? "http://localhost:8787" : "https://chat-backend-jn7wgl.quicktane.app";
  var STORE = "aec-chat";
  var MAX = 500;
  var TELEGRAM = "https://t.me/Rmsddddd";
  var CONTACTS = [
    ["Email", "mailto:svidddrommm25@gmail.com"],
    ["LinkedIn", "https://linkedin.com/in/romsvid"],
  ];
  // only these become links inside a reply
  var LINKS = /(https:\/\/t\.me\/Rmsddddd|(?:https:\/\/)?(?:www\.)?linkedin\.com\/in\/romsvid\/?|svidddrommm25@gmail\.com|(?:https:\/\/)?alieneyes\.ink(?:\/[\w\/.#-]*[\w\/])?|(?:https:\/\/)?github\.com\/romsvid-hub\/job-card-tailwind)/g;

  // The questions offered inside each case, after Impact and after Results. Change them here.
  var CASE_QUESTIONS = {
    "case-uniqkey": ["How did you find where admins got lost?", "How were these results measured?"],
    "case-uniqkey-2": ["What did the first iteration miss?", "How did you fix missed notifications?"],
    "case-atj": ["Why put accessibility tags on the job card?", "What would you do differently?"],
    "case-atj-2": ["Why two separate tracks?", "What would you do differently?"],
    "case-yoy": ["Why separate tickets from sales?", "What payment problems did you find?"],
    "case-ridi": ["How does it warn riders who don't look at the screen?", "What did your survey show?"],
  };

  var COPY = {
    en: {
      launch: "Chat with my AI",
      name: "Roman's AI assistant",
      status: "Usually replies instantly",
      offlineStatus: "Unavailable",
      greeting: "Hi! I'm an AI assistant trained by Roman. Ask me about his experience, process, or projects. If you want to talk to Roman directly, I can connect you.",
      chips: ["How does Roman approach a product?", "How does Roman hand off to developers?", "Is Roman open to new roles?", "Can Roman design and launch my product?"],
      placeholder: "Ask anything about Roman…",
      limit: "You've hit the message limit for now. Message Roman directly on Telegram.",
      offline: "The assistant is resting. Meanwhile, explore the site or reach Roman directly.",
      error: "Something went wrong. Try again, or reach Roman on Telegram.",
      loading: "Waking up…",
      disclaimer: "AI assistant · may be imperfect",
      cta: "Talk to Roman →",
      you: "You",
      retry: "Try again",
      typing: "Assistant is typing",
      open: "Chat with my AI, opens the assistant",
      minimize: "Minimize chat",
      expand: "Expand chat",
      collapse: "Collapse chat",
      send: "Send message",
    },
    // draft: waiting for Roman's check
    uk: {
      launch: "Чат з моїм AI",
      name: "AI-асистент Романа",
      status: "Зазвичай відповідає миттєво",
      offlineStatus: "Недоступний",
      greeting: "Привіт! Я AI-асистент, навчений Романом. Запитайте про його досвід, процес чи проєкти. Якщо хочете поговорити з Романом напряму, я допоможу зв'язатися.",
      chips: ["Як Роман підходить до роботи з продуктом?", "Як Роман передає роботу розробникам?", "Чи відкритий Роман до нової роботи?", "Чи може Роман розробити й запустити мій продукт?"],
      placeholder: "Запитайте що завгодно про Романа…",
      limit: "Ліміт повідомлень поки вичерпано. Напишіть Роману напряму в Telegram.",
      offline: "Асистент відпочиває. А поки перегляньте сайт або зв’яжіться з Романом напряму.",
      error: "Щось пішло не так. Спробуйте ще раз або напишіть Роману в Telegram.",
      loading: "Прокидаюсь…",
      disclaimer: "AI-асистент · може помилятися",
      cta: "Написати Роману →",
      you: "Ви",
      retry: "Спробувати ще раз",
      typing: "Асистент друкує",
      open: "Чат з моїм AI, відкриває асистента",
      minimize: "Згорнути чат",
      expand: "Розгорнути вікно",
      collapse: "Зменшити вікно",
      send: "Надіслати повідомлення",
    },
  };
  var t = /^uk/i.test(document.documentElement.lang) ? COPY.uk : COPY.en;
  var phone = window.matchMedia("(max-width: 767px)");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Analytics events only, never what was typed
  function track(name) {
    if (typeof window.clarity === "function") window.clarity("event", name);
  }
  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest('[data-popup="contact"]')) track("contact_me_click");
  }, true);

  function flag(key) {
    try { return !!sessionStorage.getItem(key); } catch (e) { return false; }
  }
  function setFlag(key) {
    try { sessionStorage.setItem(key, "1"); } catch (e) { /* not kept */ }
  }

  function icon(path) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + path + '"/></svg>';
  }
  var ICONS = {
    chat: icon("M4 5h16v11H9l-5 4z"),
    minimize: icon("M6 12h12"),
    expand: icon("M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"),
    collapse: icon("M20 10h-6V4M14 10l7-7M4 14h6v6M10 14l-7 7"),
  };

  function load() {
    try {
      var saved = JSON.parse(sessionStorage.getItem(STORE));
      if (saved && Array.isArray(saved.messages)) return saved;
    } catch (e) { /* private mode or a broken value: start over */ }
    return { open: false, expanded: false, messages: [] };
  }
  var chat = load();
  function save() {
    chat.messages = chat.messages.slice(-30);
    try { sessionStorage.setItem(STORE, JSON.stringify(chat)); } catch (e) { /* not kept */ }
  }

  // "" ready, "typing", "loading", "error", "limit", "offline"
  var view = "";
  var checked = false;
  var shown = 0;
  var root, launcher, panel, log, list, tail, field, input, send, counter, status, size, ctaRow;
  // where the focus goes back to when the chat is closed, if not to the launcher
  var opener = null;

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }

  function linkTo(label, href, cls) {
    var a = el("a", cls, label);
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener";
    return a;
  }

  function withLinks(node, text) {
    text.split(LINKS).forEach(function (part, i) {
      if (!part) return;
      if (i % 2 === 0) return node.appendChild(document.createTextNode(part));
      var href = part.indexOf("@") > 0 ? "mailto:" + part : /^https:/.test(part) ? part : "https://" + part;
      node.appendChild(linkTo(part, href));
    });
  }

  function message(role, content) {
    var box = el("div", "aec__msg" + (role === "user" ? " is-user" : ""));
    box.appendChild(el("b", "", role === "user" ? t.you : t.name));
    var p = el("p");
    if (content === null) {
      var dots = el("span", "aec__dots");
      dots.setAttribute("role", "status");
      dots.setAttribute("aria-label", t.typing);
      dots.innerHTML = "<i></i><i></i><i></i>";
      p.appendChild(dots);
    } else if (role === "user") {
      p.textContent = content;
    } else {
      withLinks(p, content);
    }
    box.appendChild(p);
    return box;
  }

  function note(text, actions, alert) {
    var box = el("div", "aec__note" + (alert ? " is-alert" : ""));
    box.setAttribute("role", alert ? "alert" : "status");
    box.appendChild(el("p", "", text));
    if (actions.length) {
      var row = el("div", "aec__actions");
      actions.forEach(function (a) { row.appendChild(a); });
      box.appendChild(row);
    }
    return box;
  }

  function render() {
    // messages are only appended, so screen readers hear the new one and not the whole log
    if (chat.messages.length < shown) { list.textContent = ""; shown = 0; }
    if (!list.firstChild) list.appendChild(message("assistant", t.greeting));
    chat.messages.slice(shown).forEach(function (m) { list.appendChild(message(m.role, m.content)); });
    shown = chat.messages.length;

    tail.textContent = "";
    var cta = function () { return linkTo(t.cta, TELEGRAM, "is-primary"); };
    if (view === "typing") tail.appendChild(message("assistant", null));
    if (view === "loading") tail.appendChild(note(t.loading, []));
    if (view === "error") {
      var retry = el("button", "", t.retry);
      retry.type = "button";
      retry.addEventListener("click", function () { input.focus(); request(); });
      tail.appendChild(note(t.error, [retry, cta()], true));
    }
    if (view === "limit") tail.appendChild(note(t.limit, [cta()]));
    if (view === "offline") {
      tail.appendChild(note(t.offline, [cta()].concat(CONTACTS.map(function (c) { return linkTo(c[0], c[1]); }))));
    }
    var lastMessage = chat.messages[chat.messages.length - 1];
    var answered = view === "" && lastMessage && lastMessage.role === "assistant";
    // suggested questions: all of them at the start, then those not asked yet, under the latest answer
    // English first: the chips turn Ukrainian only under a Ukrainian answer, which the bot
    // gives only to a Ukrainian question
    var asked = chat.messages.filter(function (m) { return m.role === "user"; });
    var set = answered && /[а-яіїєґ]/i.test(lastMessage.content) ? COPY.uk : t;
    var questions = set.chips.filter(function (question, i) {
      return !asked.some(function (m) { return m.content === COPY.en.chips[i] || m.content === COPY.uk.chips[i]; });
    });
    if (questions.length && (answered || (!lastMessage && view === ""))) {
      var chips = el("div", "aec__chips");
      chips.setAttribute("aria-live", "off");
      chips.lang = set === COPY.uk ? "uk" : "en";
      questions.forEach(function (question) {
        var chip = el("button", "aec__chip", question);
        chip.type = "button";
        chip.addEventListener("click", function () { ask(question, true); });
        chips.appendChild(chip);
      });
      tail.appendChild(chips);
    }

    var off = view === "typing" || view === "loading" || view === "limit" || view === "offline";
    input.readOnly = off;
    input.setAttribute("aria-disabled", off ? "true" : "false");
    field.classList.toggle("is-disabled", off);
    ctaRow.hidden = view === "error" || view === "limit" || view === "offline";
    status.textContent = view === "offline" ? t.offlineStatus : t.status;
    status.classList.toggle("is-off", view === "offline");
    update();
    log.scrollTop = chat.messages.length ? log.scrollHeight : 0;
    // a new answer is read from its first line, even when the chips below push it up
    if (answered) log.scrollTop += Math.min(0, list.lastChild.getBoundingClientRect().top - log.getBoundingClientRect().top - 16);
  }

  function update() {
    var length = input.value.length;
    var near = length >= MAX - 50;
    counter.textContent = length + "/" + MAX;
    counter.classList.toggle("is-near", near);
    field.classList.toggle("is-near", near);
    send.disabled = input.readOnly || !input.value.trim();
    input.style.height = "36px";
    input.style.height = Math.min(input.scrollHeight || 36, 96) + "px";
  }

  function fetchJson(url, options, ms) {
    var abort = new AbortController();
    var timer = setTimeout(function () { abort.abort(); }, ms);
    options.signal = abort.signal;
    return fetch(url, options)
      .then(function (response) {
        return response.json().then(function (data) { return { status: response.status, data: data }; });
      })
      .finally(function () { clearTimeout(timer); });
  }

  // the service sleeps when idle: wake it on open and learn if it can answer
  function wake() {
    if (checked) return;
    checked = true;
    var slow = setTimeout(function () {
      if (view === "") { view = "loading"; render(); }
    }, 700);
    fetchJson(API + "/health", {}, 45000)
      .then(function (r) {
        if (r.data.available === false) view = "offline";
        else if (view === "loading") view = "";
      })
      .catch(function () {
        checked = false; // try again next time; sending shows the error
        if (view === "loading") view = "";
      })
      .finally(function () { clearTimeout(slow); render(); });
  }

  function request() {
    view = "typing";
    render();
    var messages = chat.messages.slice(-12).map(function (m) {
      // a question asked from a case names it, so that the answer is about that case
      return m.role === "user" ? { role: m.role, content: m.content, case: m.case } : { role: m.role, content: m.content, sig: m.sig };
    });
    fetchJson(API + "/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: messages }) }, 45000)
      .then(function (r) {
        if (r.status === 200 && r.data.reply) {
          chat.messages.push({ role: "assistant", content: r.data.reply, sig: r.data.sig });
          view = "";
          save();
        } else {
          view = r.status === 429 ? "limit" : r.status === 503 ? "offline" : "error";
        }
      })
      .catch(function () { view = "error"; })
      .finally(render);
  }

  function ask(text, fromChip, caseSlug) {
    text = text.trim();
    if (!text || (view !== "" && view !== "error")) return;
    chat.messages.push({ role: "user", content: text.slice(0, MAX), case: caseSlug });
    save();
    if (!flag("aec-asked")) {
      setFlag("aec-asked");
      track("chat_first_question");
    }
    if (!fromChip) input.value = "";
    // a tapped chip must not bring the phone keyboard up over the answer
    (fromChip && phone.matches ? panel : input).focus();
    request();
  }

  function setOpen(open, focus) {
    chat.open = open;
    save();
    if (open) {
      setFlag("aec-opened");
      launcher.classList.remove("is-shining");
    }
    root.classList.toggle("is-open", open);
    panel.hidden = !open;
    launcher.hidden = open;
    document.documentElement.classList.toggle("aec-lock", open);
    panel.setAttribute("aria-modal", String(open && phone.matches));
    if (open) {
      // a limit passes with time and an outage ends: a new open asks again
      if (view === "offline") checked = false;
      if (view === "limit" || view === "offline") view = "";
      render();
      wake();
      // on phones a focused field would bring the keyboard up over the greeting
      if (focus) (phone.matches ? size.nextElementSibling : input).focus();
    } else if (focus) {
      var back = opener && opener.isConnected ? opener : launcher;
      back.focus({ preventScroll: true });
    }
    if (!open) opener = null;
  }

  function setExpanded(expanded) {
    chat.expanded = expanded;
    save();
    root.classList.toggle("is-expanded", expanded);
    var label = expanded ? t.collapse : t.expand;
    size.setAttribute("aria-label", label);
    size.title = label;
    size.innerHTML = expanded ? ICONS.collapse : ICONS.expand;
  }

  // One glint over the launcher, twice, once per visit, and only if the chat was never opened
  var shineTimer = 0;
  function shineIn(ms) {
    if (reduce.matches || shineTimer) return;
    shineTimer = setTimeout(function () {
      shineTimer = 0;
      if (flag("aec-shine") || flag("aec-opened") || chat.open || chat.messages.length || launcher.classList.contains("is-away")) return;
      setFlag("aec-shine");
      launcher.classList.add("is-shining");
    }, ms);
  }
  function shineAfterLoad() {
    if (document.readyState === "complete") shineIn(4000);
    else window.addEventListener("load", function () { shineIn(4000); });
  }

  // Phones, Home: the hero has one main action, "Contact me". The launcher stays away until
  // that button has gone above the middle of the screen, then slides in from the edge.
  function gateLauncher() {
    var contact = document.querySelector(".page-home .hero-actions .btn");
    if (!contact) return shineAfterLoad();
    var away = false;
    var acted = false;
    var settled = document.readyState === "complete";
    var frame = 0;

    function set(hide, instant) {
      if (hide === away) return;
      away = hide;
      launcher.classList.toggle("is-instant", instant);
      launcher.classList.toggle("is-away", hide);
      if (!hide) {
        launcher.classList.remove("is-off-edge");
        // slid in by scrolling: the glint follows it. Already there: the usual wait
        if (instant) shineAfterLoad();
        else shineIn(900);
      }
    }
    function check(instant) {
      frame = 0;
      if (!phone.matches) return set(false, true);
      var box = contact.getBoundingClientRect();
      var centre = box.top + box.height / 2;
      var middle = window.innerHeight / 2;
      // 40px between the two thresholds, so that the button does not flicker
      if (away && centre < middle - 20) set(false, instant);
      else if (!away && centre > middle + 20) set(true, instant);
    }
    function onScroll() {
      // a restored scroll position before the visitor has touched anything is not a scroll
      if (!frame) frame = requestAnimationFrame(function () { check(!settled && !acted); });
    }

    var box = contact.getBoundingClientRect();
    if (phone.matches && box.top + box.height / 2 >= window.innerHeight / 2) {
      away = true;
      launcher.classList.add("is-instant", "is-away", "is-off-edge");
    } else {
      shineAfterLoad();
    }
    launcher.classList.add("is-gated");
    ["touchstart", "wheel", "keydown", "pointerdown"].forEach(function (name) {
      window.addEventListener(name, function () { acted = true; }, { once: true, passive: true });
    });
    if (!settled) window.addEventListener("load", function () { setTimeout(function () { settled = true; }, 200); });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
  }

  // "Questions about this case?" right after Impact (Ridi has none: after the hero) and after Results
  function caseBlocks() {
    var page = /\/(case-[a-z0-9-]+?)(?:\.html)?\/?$/.exec(location.pathname);
    var questions = page && CASE_QUESTIONS[page[1]];
    var main = document.querySelector("main");
    if (!questions || !main) return;
    var nav = main.querySelector("[data-case-nav]");
    var accent = nav ? getComputedStyle(nav).getPropertyValue("--case-accent") : "";
    [main.querySelector("[data-m-impact]") || main.firstElementChild, document.getElementById("cs-results")].forEach(function (anchor) {
      if (!anchor) return;
      while (anchor.parentElement !== main) anchor = anchor.parentElement;
      var block = el("div", "case-ask");
      block.setAttribute("role", "group");
      block.setAttribute("aria-label", "Questions about this case?");
      if (accent) block.style.setProperty("--case-ask-accent", accent);
      block.appendChild(el("p", "case-ask__title", "Questions about this case?"));
      var row = el("div", "case-ask__chips");
      questions.forEach(function (question) {
        var chip = el("button", "case-ask__chip", question);
        chip.type = "button";
        chip.addEventListener("click", function () {
          track("chat_open_case_question");
          setOpen(true, false);
          opener = chip;
          if (view === "loading") view = "";
          ask(question, true, page[1]);
          if (!panel.contains(document.activeElement)) (phone.matches ? panel : input).focus();
        });
        row.appendChild(chip);
      });
      block.appendChild(row);
      block.appendChild(el("p", "case-ask__note", "Answered by my AI assistant"));
      anchor.after(block);
      block.classList.toggle("is-light", isLight(block));
    });
  }

  // four of the cases are light pages, two are dark: the block takes the text colour to match
  function isLight(node) {
    for (; node; node = node.parentElement) {
      var colour = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/.exec(getComputedStyle(node).backgroundColor);
      if (colour && colour[4] !== "0") return 0.299 * colour[1] + 0.587 * colour[2] + 0.114 * colour[3] > 140;
    }
    return false;
  }

  function mount(logo) {
    root = el("div", "aec");
    root.innerHTML =
      '<button type="button" class="aec__launcher" aria-haspopup="dialog">' + ICONS.chat + '<span class="aec__launch"></span></button>' +
      '<section class="aec__panel" role="dialog" tabindex="-1" hidden>' +
      '<header class="aec__head"><img class="aec__avatar" alt="">' +
      '<div class="aec__who"><span class="aec__name"></span><span class="aec__status"></span></div>' +
      '<button type="button" class="aec__icon aec__size"></button>' +
      '<button type="button" class="aec__icon aec__min">' + ICONS.minimize + "</button></header>" +
      '<div class="aec__log" role="log" aria-live="polite"><div class="aec__list"></div><div class="aec__tail"></div></div>' +
      '<form class="aec__foot"><div class="aec__cta-row"></div>' +
      '<div class="aec__field"><textarea rows="1"></textarea><button type="submit" class="aec__send">↑</button></div>' +
      '<div class="aec__meta"><span class="aec__disclaimer"></span><span class="aec__count"></span></div></form>' +
      "</section>";
    var q = function (s) { return root.querySelector(s); };
    launcher = q(".aec__launcher");
    panel = q(".aec__panel");
    log = q(".aec__log");
    list = q(".aec__list");
    tail = q(".aec__tail");
    field = q(".aec__field");
    input = q("textarea");
    send = q(".aec__send");
    counter = q(".aec__count");
    status = q(".aec__status");
    size = q(".aec__size");
    ctaRow = q(".aec__cta-row");
    var min = q(".aec__min");

    q(".aec__launch").textContent = t.launch;
    launcher.setAttribute("aria-label", t.open);
    panel.setAttribute("aria-label", t.name);
    // Clarity records the screen: the conversation stays masked
    panel.setAttribute("data-clarity-mask", "true");
    q(".aec__avatar").src = logo;
    q(".aec__name").textContent = t.name;
    q(".aec__disclaimer").textContent = t.disclaimer;
    ctaRow.appendChild(linkTo(t.cta, TELEGRAM, "aec__cta"));
    input.maxLength = MAX;
    input.placeholder = t.placeholder;
    input.setAttribute("aria-label", t.placeholder);
    send.setAttribute("aria-label", t.send);
    min.setAttribute("aria-label", t.minimize);
    min.title = t.minimize;

    launcher.addEventListener("click", function () {
      track("chat_open_button");
      setOpen(true, true);
    });
    launcher.addEventListener("animationend", function () { launcher.classList.remove("is-shining"); });
    root.addEventListener("click", function (e) {
      if (e.target.closest('a[href^="https://t.me/"]')) track("chat_telegram_click");
    });
    min.addEventListener("click", function () { setOpen(false, true); });
    size.addEventListener("click", function () { setExpanded(!chat.expanded); });
    input.addEventListener("input", update);
    q("form").addEventListener("submit", function (e) {
      e.preventDefault();
      ask(input.value);
    });
    root.addEventListener("keydown", function (e) {
      if (!chat.open) return;
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false, true);
      } else if (e.key === "Enter" && !e.shiftKey && !e.isComposing && e.target === input) {
        e.preventDefault();
        ask(input.value);
      } else if (e.key === "Tab") {
        var items = Array.prototype.filter.call(
          panel.querySelectorAll("button:not(:disabled), a, textarea"),
          function (node) { return node.getClientRects().length; }
        );
        var first = items[0];
        var last = items[items.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    // a question left without an answer (the page changed while waiting)
    var lastMessage = chat.messages[chat.messages.length - 1];
    if (lastMessage && lastMessage.role === "user") view = "error";

    document.body.appendChild(root);
    setExpanded(chat.expanded);
    caseBlocks();
    gateLauncher();
    if (chat.open) setOpen(true, false);

    // alieneyes.ink/?chat=open: opens the chat and nothing else, then leaves the address
    var query = new URLSearchParams(location.search);
    if (query.get("chat") === "open") {
      query.delete("chat");
      var rest = query.toString();
      history.replaceState(history.state, "", location.pathname + (rest ? "?" + rest : "") + location.hash);
      track("chat_open_link");
      setOpen(true, true);
    }
  }

  // One quiet request per visit, so that the sleeping service is already awake by the time
  // the chat is opened. It runs after the page has loaded and ignores every failure.
  function warmUp() {
    try {
      if (sessionStorage.getItem("aec-awake")) return;
      sessionStorage.setItem("aec-awake", "1");
    } catch (e) { return; }
    fetch(API + "/health").catch(function () {});
  }
  function whenIdle() {
    if (window.requestIdleCallback) window.requestIdleCallback(warmUp, { timeout: 3000 });
    else setTimeout(warmUp, 1000);
  }
  if (document.readyState === "complete") whenIdle();
  else window.addEventListener("load", whenIdle);

  var css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = new URL("../css/chat-widget.css", script.src).href;
  css.onload = function () { mount(new URL("../assets/icons/favicon-180.png", script.src).href); };
  document.head.appendChild(css);
})();
