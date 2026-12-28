/*
  The questions the chat suggests (js/chat-widget.js). Change them here.
  Per case: the card that grows out of the chat button shows the first two and the product
  question; the empty chat shows the whole list. "general" is for Home and About.
    label   the text of the button (English, up to 60 characters)
    prompt  what is sent to the assistant
    uk      the same question in Ukrainian, offered under a Ukrainian answer
  The assistant's answers are written in knowledge-base/ (not published).
*/
(function () {
  function q(label, uk) {
    return { label: label, prompt: label, uk: uk };
  }
  var product = q("Can Roman design and launch my product?", "Чи може Роман розробити й запустити мій продукт?");
  window.CASE_CARD_THIRD = product; // the third question on every case card
  window.CASE_QUESTIONS = {
    "case-uniqkey": [
      q("What didn't work in iteration 1, and why?", "Що не спрацювало в першій ітерації і чому?"),
      q("How did you design for different admin roles?", "Як ти проєктував під різні ролі адміністраторів?"),
      product,
    ],
    "case-uniqkey-2": [
      q("How did you push back on showing everything upfront?", "Як ти переконав не показувати все одразу?"),
      q("How do you redesign a live app without disrupting users?", "Як оновити живий застосунок, не зламавши роботу користувачам?"),
      product,
    ],
    "case-atj": [
      q("What was your personal part in a team project?", "Який був саме твій внесок у командному проєкті?"),
      q("Why tags on the card, not just filters?", "Чому теги на картці, а не лише фільтри?"),
      q("How did you design for accessibility, not just about it?", "Як ти проєктував доступність, а не просто писав про неї?"),
    ],
    "case-atj-2": [
      q("How do you get businesses through 300 questions?", "Як провести бізнес через 300 питань?"),
      q("How did SMB and enterprise versions differ?", "Чим відрізнялись версії для SMB і enterprise?"),
      q("Why several users per enterprise, not one admin?", "Чому кілька користувачів від компанії, а не один адмін?"),
    ],
    "case-yoy": [
      q("How did a designer catch 4 payment defects?", "Як дизайнер знайшов 4 дефекти оплати?"),
      q("Why move ticket sales out of the event builder?", "Чому продажі квитків винесено з конструктора івенту?"),
      q("What would you do differently?", "Що б ти зробив інакше?"),
    ],
    "case-ridi": [
      q("How do you design for use while riding?", "Як проєктувати для використання на ходу?"),
      q("What's validated, and what's still a guess?", "Що перевірено, а що досі припущення?"),
      product,
    ],
    general: [
      q("How does Roman approach a product?", "Як Роман підходить до роботи з продуктом?"),
      q("How does Roman hand off to developers?", "Як Роман передає роботу розробникам?"),
      q("Is Roman open to new roles?", "Чи відкритий Роман до нової роботи?"),
      product,
    ],
  };
})();
