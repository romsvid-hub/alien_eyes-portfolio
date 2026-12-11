/*
  Experience: the ONE source of this section for Home and About. Edit the rows here and
  both pages change; there is no second copy in the HTML.

  Each page has an empty <section ... data-exp-source> directly followed by this script,
  which fills it while the page is still being parsed: anchors (#experience), the scroll
  scenario on Home and the other scripts see the finished markup. Behaviour:
  js/experience-accordion.js, styles: css/experience.css. Without JavaScript the section
  shows its heading and the CV link (<noscript> in the page).

  When done, the script takes its own tag out of the page: styles that look at what comes
  right after the section (spacing, the Reviews stop on Home) need the next section there.
*/
(function () {
  var script = document.currentScript;
  var section = script && script.previousElementSibling;
  if (!section || !section.hasAttribute("data-exp-source")) return;
  section.insertAdjacentHTML(
    "beforeend",
    String.raw`
        <h2 class="h2-section experience-heading home-col" data-reveal>Experience:</h2>
        <ul class="experience-list home-col" data-reveal-group data-reveal-stagger="60" data-exp-list>
          <li class="exp" data-exp>
            <div class="exp__head">
              <div class="exp__title">
                <p class="exp__role" id="exp-independent-title">Product Designer (NDA) · Part&#8209;time</p>
                <p class="exp__dates"><time datetime="2025-04">Apr&nbsp;2025</time> – Present</p>
              </div>
              <button class="exp__toggle" type="button" aria-expanded="false" aria-controls="exp-independent-panel" aria-label="Show details: Product Designer (NDA), part-time"><span class="exp__chev"><svg class="exp__chev-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><path d="M6 9L12 15L18 9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button>
              <div class="exp__body">
                <div class="exp__fold exp__fold--summary"><div class="exp__fold-in"><p class="exp__summary">Events platform MVP&nbsp;in&nbsp;one&nbsp;month (14-screen organizer flow, Design System, 4 payment-integration defects caught before launch); an&nbsp;education brand and&nbsp;website run&nbsp;for&nbsp;about a&nbsp;year; a&nbsp;gamified interactive prototype from research to&nbsp;deployed code.</p></div></div>
                <div class="exp__fold exp__fold--panel"><div class="exp__fold-in">
                  <div class="exp__panel" id="exp-independent-panel" role="region" aria-labelledby="exp-independent-title">
                    <ul class="exp__list" role="list">
                      <li>Deliver product, web&nbsp;and&nbsp;brand design for&nbsp;private clients, from discovery and&nbsp;user flows to&nbsp;high-fidelity UI&nbsp;and&nbsp;handoff.</li>
                      <li>Took an&nbsp;interactive game prototype from research to&nbsp;a&nbsp;Vercel deploy: Figma variables and&nbsp;components → React + Tailwind, CI&nbsp;with visual QA&nbsp;against Figma in&nbsp;three browsers.</li>
                      <li>Use&nbsp;AI-assisted workflows (Claude Code, Figma MCP) under my&nbsp;own&nbsp;specs, review and&nbsp;quality criteria.</li>
                    </ul>
                    <p class="exp__note">Client details under NDA.</p>
                  </div>
                </div></div>
              </div>
            </div>
          </li>
          <li class="exp" data-exp>
            <div class="exp__head">
              <div class="exp__title">
                <p class="exp__role" id="exp-atj-title">UX&#8288;/&#8288;Product Designer · <a class="exp__company" href="https://www.alltogether.jobs/" target="_blank" rel="noopener">All&nbsp;Together&nbsp;Jobs</a>, Ukraine</p>
                <p class="exp__dates"><time datetime="2025-09">Sep&nbsp;2025</time> – <time datetime="2026-08">Aug&nbsp;2026</time></p>
              </div>
              <button class="exp__toggle" type="button" aria-expanded="false" aria-controls="exp-atj-panel" aria-label="Show details: UX/Product Designer at All Together Jobs"><span class="exp__chev"><svg class="exp__chev-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><path d="M6 9L12 15L18 9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button>
              <div class="exp__body">
                <div class="exp__fold exp__fold--summary"><div class="exp__fold-in"><p class="exp__summary">Inclusion assessment SaaS: led&nbsp;UX&nbsp;as&nbsp;the&nbsp;main designer, WCAG&nbsp;2.2&nbsp;AA handoff. Inclusive hiring platform: vacancy search, filters and&nbsp;job&nbsp;cards in&nbsp;a&nbsp;team of&nbsp;4 designers.</p></div></div>
                <div class="exp__fold exp__fold--panel"><div class="exp__fold-in">
                  <div class="exp__panel" id="exp-atj-panel" role="region" aria-labelledby="exp-atj-title">
                    <ul class="exp__list" role="list">
                      <li>Designed the&nbsp;product foundation for&nbsp;an&nbsp;inclusive employment platform (DEI&nbsp;&amp; WCAG), turning an&nbsp;unorganized content ecosystem into a&nbsp;development-ready UX&nbsp;architecture.</li>
                      <li>Split the&nbsp;product into two&nbsp;tracks, a&nbsp;full audit for&nbsp;Enterprise and&nbsp;a&nbsp;shorter modular version for&nbsp;SMB, based on&nbsp;a&nbsp;quantitative survey and&nbsp;18 in-depth interviews.</li>
                      <li>Facilitated stakeholder workshops (HMW&nbsp;framing, ideation, MVP&nbsp;prioritization).</li>
                      <li>Delivered a&nbsp;full handoff: clickable prototype, interaction specs, product logic and&nbsp;WCAG 2.2 AA&nbsp;requirements.</li>
                    </ul>
                    <p class="exp__links">
                      <a class="exp__case" href="case-atj">View case: Inclusive Hiring Platform <span aria-hidden="true">→</span></a>
            <a class="exp__case" href="case-atj-2">View case: One&nbsp;Questionnaire, Two&nbsp;Audiences <span aria-hidden="true">→</span></a>
                    </p>
                  </div>
                </div></div>
              </div>
            </div>
          </li>
          <li class="exp is-open" data-exp>
            <div class="exp__head">
              <div class="exp__title">
                <p class="exp__role" id="exp-uniqkey-title">Product Designer · <a class="exp__company" href="https://www.uniqkey.eu/" target="_blank" rel="noopener">Uniqkey&nbsp;A&#8288;/&#8288;S</a>, Denmark</p>
                <p class="exp__dates"><time datetime="2021-12">Dec&nbsp;2021</time> – <time datetime="2024-11">Nov&nbsp;2024</time></p>
              </div>
              <button class="exp__toggle" type="button" aria-expanded="true" aria-controls="exp-uniqkey-panel" aria-label="Show details: Product Designer at Uniqkey A/S"><span class="exp__chev"><svg class="exp__chev-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><path d="M6 9L12 15L18 9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button>
              <div class="exp__body">
                <div class="exp__fold exp__fold--summary"><div class="exp__fold-in"><p class="exp__summary">Rebuilt Admin Portal navigation: data found 30% faster, support requests down 27%.</p></div></div>
                <div class="exp__fold exp__fold--panel"><div class="exp__fold-in">
                  <div class="exp__panel" id="exp-uniqkey-panel" role="region" aria-labelledby="exp-uniqkey-title">
                    <ul class="exp__list" role="list">
                      <li>Main and, most of&nbsp;the&nbsp;time, the&nbsp;only designer of&nbsp;the&nbsp;Admin Portal, Partner Portal, Browser Extension and&nbsp;Mobile App.</li>
                      <li>Rebuilt Admin Portal navigation: data found 30% faster, support requests down 27%, 95% of&nbsp;users noticed the&nbsp;improvement.</li>
                      <li>Redesigned the&nbsp;2FA Mobile App&nbsp;in&nbsp;two&nbsp;iterations: information found 40% faster.</li>
                      <li>Redesign was&nbsp;part of&nbsp;a&nbsp;team effort behind 35% annual revenue growth.</li>
                    </ul>
                    <p class="exp__links">
                      <a class="exp__case" href="case-uniqkey">View case: From Numbers To&nbsp;Decisions <span aria-hidden="true">→</span></a>
            <a class="exp__case" href="case-uniqkey-2">View case: 2FA and&nbsp;Security <span aria-hidden="true">→</span></a>
                    </p>
                  </div>
                </div></div>
              </div>
            </div>
          </li>
          <li class="exp" data-exp>
            <div class="exp__head">
              <div class="exp__title">
                <p class="exp__role" id="exp-justplay-title">UI&#8288;/&#8288;UX Designer · <a class="exp__company" href="https://www.justplayengine.com/" target="_blank" rel="noopener">JustPlay&nbsp;GmbH</a>, Germany</p>
                <p class="exp__dates"><time datetime="2021-04">Apr&nbsp;2021</time> – <time datetime="2021-11">Nov&nbsp;2021</time></p>
              </div>
              <button class="exp__toggle" type="button" aria-expanded="false" aria-controls="exp-justplay-panel" aria-label="Show details: UI/UX Designer at JustPlay GmbH"><span class="exp__chev"><svg class="exp__chev-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><path d="M6 9L12 15L18 9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button>
              <div class="exp__body">
                <div class="exp__fold exp__fold--summary"><div class="exp__fold-in"><p class="exp__summary">Onboarding, Reward and&nbsp;Withdrawal Flows; design variants for&nbsp;A&#8288;/&#8288;B tests.</p></div></div>
                <div class="exp__fold exp__fold--panel"><div class="exp__fold-in">
                  <div class="exp__panel" id="exp-justplay-panel" role="region" aria-labelledby="exp-justplay-title">
                    <ul class="exp__list" role="list">
                      <li>Designed core flows for&nbsp;a&nbsp;mobile gaming platform: onboarding, tutorials, transactions and&nbsp;withdrawals.</li>
                      <li>Created and&nbsp;tested UI&nbsp;variations for&nbsp;A/B experiments that informed marketing and&nbsp;product decisions.</li>
                      <li>Built reusable UI&nbsp;components and&nbsp;kept the&nbsp;UI&nbsp;kit&nbsp;consistent.</li>
                    </ul>
                  </div>
                </div></div>
              </div>
            </div>
          </li>
          <li class="exp" data-exp>
            <div class="exp__head">
              <div class="exp__title">
                <p class="exp__role" id="exp-lampa-title">UI&#8288;/&#8288;UX &amp; Graphic Designer · <a class="exp__company" href="https://lampa.dev/" target="_blank" rel="noopener">LAMPA</a>, Ukraine</p>
                <p class="exp__dates"><time datetime="2020-02">Feb&nbsp;2020</time> – <time datetime="2021-04">Apr&nbsp;2021</time></p>
              </div>
              <button class="exp__toggle" type="button" aria-expanded="false" aria-controls="exp-lampa-panel" aria-label="Show details: UI/UX &amp; Graphic Designer at LAMPA"><span class="exp__chev"><svg class="exp__chev-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><path d="M6 9L12 15L18 9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button>
              <div class="exp__body">
                <div class="exp__fold exp__fold--summary"><div class="exp__fold-in"><p class="exp__summary">Web&nbsp;and&nbsp;Mobile Interfaces for&nbsp;Banking, SaaS, Healthcare and&nbsp;E&#8209;Commerce.</p></div></div>
                <div class="exp__fold exp__fold--panel"><div class="exp__fold-in">
                  <div class="exp__panel" id="exp-lampa-panel" role="region" aria-labelledby="exp-lampa-title">
                    <ul class="exp__list" role="list">
                      <li>Designed web&nbsp;and&nbsp;mobile interfaces for&nbsp;banking, SaaS, healthcare and&nbsp;e‑commerce products.</li>
                      <li>Built information architecture and&nbsp;user flows from UX&nbsp;research and&nbsp;usability analysis.</li>
                      <li>Worked with developers to&nbsp;keep implementation accurate and&nbsp;the&nbsp;experience consistent.</li>
                    </ul>
                  </div>
                </div></div>
              </div>
            </div>
          </li>
          <li class="exp" data-exp>
            <div class="exp__head">
              <div class="exp__title">
                <p class="exp__role" id="exp-earlier-title">Early experience · 4 roles</p>
                <p class="exp__dates"><time datetime="2016-04">Apr&nbsp;2016</time> – <time datetime="2020-07">Jul&nbsp;2020</time></p>
              </div>
              <button class="exp__toggle" type="button" aria-expanded="false" aria-controls="exp-earlier-panel" aria-label="Show details: Early experience · 4 roles"><span class="exp__chev"><svg class="exp__chev-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><path d="M6 9L12 15L18 9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button>
              <div class="exp__body">
                <div class="exp__fold exp__fold--summary"><div class="exp__fold-in"><p class="exp__summary">Alien Eyes, SoftServe, Hochu Rayu and&nbsp;YOHO: UX&#8288;/&#8288;UI, digital product design and&nbsp;retail branding.</p></div></div>
                <div class="exp__fold exp__fold--panel"><div class="exp__fold-in">
                  <div class="exp__panel" id="exp-earlier-panel" role="region" aria-labelledby="exp-earlier-title">
                    <ul class="exp__list" role="list">
                      <li>Designer · Alien Eyes, Ukraine (Jun&nbsp;2019 – Jul&nbsp;2020): UX&#8288;/&#8288;UI, Branding and&nbsp;Digital Product Design for&nbsp;Upwork clients.</li>
                      <li>Experience Design Intern · SoftServe, Ukraine (Feb&nbsp;2019 – Jun&nbsp;2019): Information Architecture, User Flows and&nbsp;Mobile UI&nbsp;concepts.</li>
                      <li>Graphic Designer · Hochu Rayu, Ukraine (Jan&nbsp;2017 – Feb&nbsp;2019): Retail Branding.</li>
                      <li>Junior Graphic Designer · YOHO, Poland (Apr&nbsp;2016 – Oct&nbsp;2016): Retail Branding.</li>
                    </ul>
                  </div>
                </div></div>
              </div>
            </div>
          </li>
        </ul>
      `
  );
  script.parentNode.removeChild(script);
})();
