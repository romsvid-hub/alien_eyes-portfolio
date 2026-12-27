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

  // Which case this is, if any: its questions are suggested, and every question typed here
  // names it, so that the assistant knows what "this case" is. The questions: js/case-questions.js
  var PAGE = (/\/(case-[a-z0-9-]+?)(?:\.html)?\/?$/.exec(location.pathname) || [])[1];
  var QUESTIONS = (window.CASE_QUESTIONS || {})[PAGE || "general"] || [];

  var COPY = {
    en: {
      launch: "Chat with my AI",
      name: "Roman's AI assistant",
      status: "Usually replies instantly",
      offlineStatus: "Unavailable",
      greeting: "Hi! I'm an AI assistant trained by Roman. Ask me about his experience, process, or projects. If you'd rather talk to Roman directly, he's on Telegram.",
      greetingCase: "Hi! I'm an AI assistant trained by Roman. Ask me about this case or anything else about Roman.",
      cardTitle: "Questions about this case?",
      cardRegion: "Questions about this case",
      cardBy: "Answered by my AI assistant",
      cardOther: "Ask something else →",
      cardClose: "Collapse questions",
      placeholder: "Ask anything about Roman…",
      limit: "You've hit the message limit for now. Message Roman directly on Telegram.",
      offline: "The assistant is resting. Meanwhile, explore the site or reach Roman directly.",
      error: "Assistant is unavailable right now.",
      loading: "Waking up…",
      disclaimer: "AI assistant · may be imperfect · messages are processed by Anthropic",
      cta: "Chat with Roman on Telegram →",
      ctaLabel: "Chat with Roman on Telegram, opens in a new tab",
      language: "Chat language",
      you: "You",
      retry: "Try again",
      typing: "Assistant is typing",
      open: "Chat with my AI, opens the assistant",
      minimize: "Minimize chat",
      send: "Send message",
    },
    // draft: waiting for Roman's check
    uk: {
      launch: "Чат з моїм AI",
      name: "AI-асистент Романа",
      status: "Зазвичай відповідає миттєво",
      offlineStatus: "Недоступний",
      greeting: "Привіт! Я AI-асистент, навчений Романом. Запитайте про його досвід, процес чи проєкти. Якщо захочете поговорити з Романом напряму, він у Telegram.",
      greetingCase: "Привіт! Я AI-асистент, навчений Романом. Запитайте про цей кейс або будь-що інше про Романа.",
      cardTitle: "Питання про цей кейс?",
      cardRegion: "Питання про цей кейс",
      cardBy: "Відповідає мій AI-асистент",
      cardOther: "Запитати інше →",
      cardClose: "Згорнути питання",
      placeholder: "Запитайте що завгодно про Романа…",
      limit: "Ліміт повідомлень поки вичерпано. Напишіть Роману напряму в Telegram.",
      offline: "Асистент відпочиває. А поки перегляньте сайт або зв’яжіться з Романом напряму.",
      error: "Асистент зараз недоступний.",
      loading: "Прокидаюсь…",
      disclaimer: "AI-асистент · може помилятися · повідомлення обробляє Anthropic",
      cta: "Написати Роману в Telegram →",
      ctaLabel: "Написати Роману в Telegram, відкриється в новій вкладці",
      language: "Мова чату",
      you: "Ви",
      retry: "Спробувати ще раз",
      typing: "Асистент друкує",
      open: "Чат з моїм AI, відкриває асистента",
      minimize: "Згорнути чат",
      send: "Надіслати повідомлення",
    },
  };
  var t; // set below, once the saved choice is read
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
  };

  function load() {
    try {
      var saved = JSON.parse(sessionStorage.getItem(STORE));
      if (saved && Array.isArray(saved.messages)) return saved;
    } catch (e) { /* private mode or a broken value: start over */ }
    return { open: false, messages: [] };
  }
  var chat = load();
  // the choice made with the EN | UA switch, otherwise the language of the page
  t = COPY[chat.lang] || (/^uk/i.test(document.documentElement.lang) ? COPY.uk : COPY.en);
  function save() {
    chat.messages = chat.messages.slice(-30);
    try { sessionStorage.setItem(STORE, JSON.stringify(chat)); } catch (e) { /* not kept */ }
  }

  // "" ready, "typing", "loading", "error", "limit", "offline"
  var view = "";
  var checked = false;
  var shown = 0;
  var root, launcher, panel, log, list, tail, field, input, send, counter, status, min, ctaRow;
  // the card with the case questions that grows out of the launcher, while it is there
  var card = null;
  var cardFrom = 0;
  var cardBox = null;
  var logoUrl = "";
  var roomForCard = window.matchMedia("(min-width: 768px) and (min-height: 500px)");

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
    if (!list.firstChild) list.appendChild(message("assistant", PAGE ? t.greetingCase : t.greeting));
    chat.messages.slice(shown).forEach(function (m) { list.appendChild(message(m.role, m.content)); });
    shown = chat.messages.length;

    tail.textContent = "";
    var cta = function () { return telegram("is-primary"); };
    if (view === "typing") tail.appendChild(message("assistant", null));
    if (view === "loading") tail.appendChild(note(t.loading, []));
    if (view === "error") {
      var retry = el("button", "", t.retry);
      retry.type = "button";
      retry.addEventListener("click", function () { input.focus(); request(); });
      var mail = linkTo(CONTACTS[0][0], CONTACTS[0][1]);
      tail.appendChild(note(t.error, [retry, mail, cta()], true));
    }
    if (view === "limit") tail.appendChild(note(t.limit, [cta()]));
    if (view === "offline") {
      tail.appendChild(note(t.offline, [cta()].concat(CONTACTS.map(function (c) { return linkTo(c[0], c[1]); }))));
    }
    var lastMessage = chat.messages[chat.messages.length - 1];
    var answered = view === "" && lastMessage && lastMessage.role === "assistant";
    // suggested questions: all of this page's at the start, then those not asked yet, under
    // the latest answer. In the language of the switch; while it is untouched they also turn
    // Ukrainian under a Ukrainian answer, which the bot gives only to a Ukrainian question
    var uk = !chat.lang && answered && /[а-яіїєґ]/i.test(lastMessage.content);
    var questions = unused(QUESTIONS);
    if (questions.length && (answered || (!lastMessage && view === ""))) {
      var chips = el("div", "aec__chips");
      chips.setAttribute("aria-live", "off");
      chips.lang = uk || t === COPY.uk ? "uk" : "en";
      questions.forEach(function (item) {
        var question = chips.lang === "uk" ? item.uk : item.label;
        var chip = el("button", "aec__chip", question);
        chip.type = "button";
        chip.addEventListener("click", function () { ask(chips.lang === "uk" ? item.uk : item.prompt, true); });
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
      // a question asked on a case page names it, so that "this case" means something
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

  function ask(text, fromChip) {
    text = text.trim();
    if (!text || (view !== "" && view !== "error")) return;
    chat.messages.push({ role: "user", content: text.slice(0, MAX), case: PAGE });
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

  // the questions that have not been asked yet, on any page
  function unused(items) {
    return items.filter(function (item) {
      return !chat.messages.some(function (m) { return m.role === "user" && (m.content === item.prompt || m.content === item.uk); });
    });
  }

  function setOpen(open, focus) {
    chat.open = open;
    save();
    if (open) {
      setFlag("aec-opened");
      launcher.classList.remove("is-shining");
      removeCard(true);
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
      if (focus) (phone.matches ? min : input).focus();
    } else if (focus) {
      launcher.focus({ preventScroll: true });
    }
  }

  // One glint over the launcher, twice, once per visit, and only if the chat was never opened
  var shineTimer = 0;
  function shineIn(ms) {
    if (reduce.matches || shineTimer) return;
    shineTimer = setTimeout(function () {
      shineTimer = 0;
      if (flag("aec-shine") || flag("aec-opened") || chat.open || card || chat.messages.length || launcher.classList.contains("is-away")) return;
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

  // Desktop and tablets: once Impact has gone under the header, the launcher grows, once per
  // case and visit, into a small card with two questions about the case. It takes no focus,
  // blocks nothing, folds back by itself one screen later, and never comes back once gone.
  function watchCard() {
    if (!PAGE || !QUESTIONS.length || flag("aec-card:" + PAGE) || !("IntersectionObserver" in window)) return;
    // Ridi has no Impact block: its hero
    var after = document.querySelector("main [data-m-impact]") || document.querySelector("main > section");
    if (!after) return;
    var header = document.querySelector(".site-nav");
    var top = header ? header.offsetHeight : 59;
    // the huge bottom margin leaves one way to be "not intersecting": gone above the header,
    // however the page got there (scroll, jump, reload)
    var past = false;
    var timer = 0;
    var watch = new IntersectionObserver(function (entries) {
      past = !entries[entries.length - 1].isIntersecting;
      attempt();
    }, { rootMargin: "-" + top + "px 0px 100000px 0px" });
    // no free corner at that moment: ask again when the scroll has settled
    function retry() {
      clearTimeout(timer);
      timer = setTimeout(attempt, 250);
    }
    function attempt() {
      if (!past || showCard() === false) return;
      watch.disconnect();
      clearTimeout(timer);
      window.removeEventListener("scroll", retry);
    }
    watch.observe(after);
    window.addEventListener("scroll", retry, { passive: true });
  }

  // Does any text of the page lie under this box, now or up to "ahead" pixels further down?
  function textUnder(box, ahead) {
    var range = document.createRange();
    var bottom = box.bottom + ahead;
    function under(r) {
      return r.width > 1 && r.height > 1 && r.right > box.left && r.left < box.right && r.bottom > box.top && r.top < bottom;
    }
    return Array.prototype.some.call(document.querySelectorAll("main, footer"), function (part) {
      var walker = document.createTreeWalker(part, NodeFilter.SHOW_TEXT);
      var node;
      while ((node = walker.nextNode())) {
        if (!node.data.trim()) continue;
        var outer = node.parentElement.getBoundingClientRect();
        // screen-reader-only text takes one pixel
        if (outer.width <= 1 || !under(outer)) continue;
        range.selectNodeContents(node);
        if (Array.prototype.some.call(range.getClientRects(), under)) return true;
      }
      return false;
    });
  }

  // false: no room for it now, ask again later
  function showCard() {
    if (!roomForCard.matches) return false;
    var items = unused(QUESTIONS.slice(0, 2));
    if (chat.open || !items.length) return setFlag("aec-card:" + PAGE);

    card = el("section", "aec__card");
    card.setAttribute("role", "region");
    card.setAttribute("aria-label", t.cardRegion);
    card.setAttribute("data-case", PAGE);
    card.lang = t === COPY.uk ? "uk" : "en";
    card.appendChild(el("p", "aec__card-title", t.cardTitle));
    var by = el("p", "aec__card-by");
    var face = el("img");
    face.src = logoUrl;
    face.alt = "";
    by.appendChild(face);
    by.appendChild(document.createTextNode(t.cardBy));
    card.appendChild(by);
    items.forEach(function (item) {
      var chip = el("button", "aec__card-chip", t === COPY.uk ? item.uk : item.label);
      chip.type = "button";
      chip.addEventListener("click", function () {
        track("case_chip_click");
        setOpen(true, false);
        if (view === "loading") view = "";
        ask(t === COPY.uk ? item.uk : item.prompt, true);
        if (!panel.contains(document.activeElement)) input.focus();
      });
      card.appendChild(chip);
    });
    var other = el("button", "aec__card-other", t.cardOther);
    other.type = "button";
    other.addEventListener("click", function () {
      setOpen(true, false);
      input.focus();
    });
    card.appendChild(other);
    // last in the order of Tab, drawn in the top corner
    var close = el("button", "aec__card-close", "×");
    close.type = "button";
    close.setAttribute("aria-label", t.cardClose);
    close.title = t.cardClose;
    close.addEventListener("click", dismissCard);
    card.appendChild(close);

    var had = document.activeElement === launcher;
    var from = launcher.getBoundingClientRect();
    root.appendChild(card);
    // shown only where it covers no text, with half a screen to spare so that it does not flash
    cardBox = card.getBoundingClientRect();
    if (textUnder(cardBox, window.innerHeight / 2)) {
      card.remove();
      card = null;
      return false;
    }
    setFlag("aec-card:" + PAGE);
    launcher.hidden = true;
    morph(card, from, false);
    if (had) card.querySelector("button").focus({ preventScroll: true });
    cardFrom = window.scrollY;
    window.addEventListener("scroll", foldWhenPast, { passive: true });
    window.addEventListener("resize", foldWhenPast);
    track("case_card_shown");
  }

  // out of the pill and back into it, anchored in the corner both share
  function morph(node, pill, back) {
    if (!node.animate) return null;
    var box = node.getBoundingClientRect();
    var small = { opacity: 0 };
    if (!reduce.matches && pill.width) small.transform = "scale(" + pill.width / box.width + "," + pill.height / box.height + ")";
    var full = { opacity: 1 };
    if (small.transform) full.transform = "none";
    return node.animate(back ? [full, small] : [small, full], { duration: 220, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
  }

  function removeCard(instant) {
    if (!card) return;
    var node = card;
    card = null;
    window.removeEventListener("scroll", foldWhenPast);
    window.removeEventListener("resize", foldWhenPast);
    var focused = node.contains(document.activeElement);
    var done = function () {
      node.remove();
      launcher.hidden = chat.open;
      if (focused && !chat.open) launcher.focus({ preventScroll: true });
    };
    if (instant) return done();
    launcher.hidden = false;
    var pill = launcher.getBoundingClientRect();
    launcher.hidden = true;
    var animation = morph(node, pill, true);
    if (!animation) return done();
    node.style.pointerEvents = "none";
    animation.onfinish = done;
    animation.oncancel = done;
  }

  function dismissCard() {
    track("case_card_dismiss");
    removeCard(false);
  }

  function foldWhenPast(e) {
    if (e && e.type === "resize") cardBox = card.getBoundingClientRect();
    // about to cover text: gone at once, a folding animation would pass over it
    if (textUnder(cardBox, 24)) return removeCard(true);
    // "about one screen": scroll snapping (js/case-slides.js) can stop a little short of a whole one
    if (!roomForCard.matches || Math.abs(window.scrollY - cardFrom) >= window.innerHeight * 0.8) removeCard(false);
  }

  function telegram(cls) {
    var a = linkTo(t.cta, TELEGRAM, cls);
    a.setAttribute("aria-label", t.ctaLabel);
    return a;
  }

  // every text that is not redrawn by render()
  function applyCopy() {
    var code = t === COPY.uk ? "uk" : "en";
    var q = function (s) { return root.querySelector(s); };
    q(".aec__launch").textContent = t.launch;
    launcher.setAttribute("aria-label", t.open);
    launcher.lang = panel.lang = code;
    panel.setAttribute("aria-label", t.name);
    q(".aec__name").textContent = t.name;
    q(".aec__disclaimer").textContent = t.disclaimer;
    q(".aec__lang").setAttribute("aria-label", t.language);
    Array.prototype.forEach.call(q(".aec__lang").querySelectorAll("button"), function (button) {
      button.setAttribute("aria-pressed", String(button.getAttribute("data-lang") === code));
    });
    ctaRow.textContent = "";
    ctaRow.appendChild(telegram("aec__cta"));
    input.placeholder = t.placeholder;
    input.setAttribute("aria-label", t.placeholder);
    send.setAttribute("aria-label", t.send);
    min.setAttribute("aria-label", t.minimize);
    min.title = t.minimize;
  }

  // what was already said stays as it was; the widget's own words change
  function setLang(lang) {
    chat.lang = lang;
    save();
    t = COPY[lang];
    applyCopy();
    if (list.firstChild) list.firstChild.querySelector("p").textContent = PAGE ? t.greetingCase : t.greeting;
    Array.prototype.forEach.call(list.querySelectorAll(".aec__msg b"), function (name) {
      name.textContent = name.parentNode.classList.contains("is-user") ? t.you : t.name;
    });
    render();
  }

  function mount(logo) {
    root = el("div", "aec");
    root.innerHTML =
      '<button type="button" class="aec__launcher" aria-haspopup="dialog">' + ICONS.chat + '<span class="aec__launch"></span></button>' +
      '<section class="aec__panel" role="dialog" tabindex="-1" hidden>' +
      '<header class="aec__head"><img class="aec__avatar" alt="">' +
      '<div class="aec__who"><span class="aec__name"></span><span class="aec__status"></span></div>' +
      '<div class="aec__lang" role="group"><button type="button" lang="en" data-lang="en">EN</button><span aria-hidden="true">|</span><button type="button" lang="uk" data-lang="uk">UA</button></div>' +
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
    ctaRow = q(".aec__cta-row");
    min = q(".aec__min");

    // Clarity records the screen: the conversation stays masked
    panel.setAttribute("data-clarity-mask", "true");
    q(".aec__avatar").src = logo;
    logoUrl = logo;
    input.maxLength = MAX;
    applyCopy();

    launcher.addEventListener("click", function () {
      track("chat_open_button");
      setOpen(true, true);
    });
    launcher.addEventListener("animationend", function () { launcher.classList.remove("is-shining"); });
    root.addEventListener("click", function (e) {
      if (e.target.closest('a[href^="https://t.me/"]')) track("chat_telegram_click");
    });
    min.addEventListener("click", function () { setOpen(false, true); });
    q(".aec__lang").addEventListener("click", function (e) {
      var button = e.target.closest("button");
      if (button) setLang(button.getAttribute("data-lang"));
    });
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

    // Esc folds the card from anywhere on the page, unless a header popup is the thing to close
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && card && !chat.open && !document.documentElement.classList.contains("nav-popup-open")) dismissCard();
    });

    // a question left without an answer (the page changed while waiting)
    var lastMessage = chat.messages[chat.messages.length - 1];
    if (lastMessage && lastMessage.role === "user") view = "error";

    document.body.appendChild(root);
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
    watchCard();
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
