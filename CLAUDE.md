# alieneyes.ink (Copy-Portfolio)

Портфоліо Product Designer Романа Свідерського для рекрутерів, hiring-менеджерів і клієнтів. Статичний HTML/CSS/vanilla JS без збірки, GitHub Pages з `main` (корінь репо), домен у `CNAME`. На кожній сторінці AI-чат з окремим бекендом.

**Репо публічний: кожен закомічений файл видно на GitHub.** Сайт (GitHub Pages) віддає все, крім переліченого в `_config.yml` (`CLAUDE.md`, `docs/`, `scripts/`, `Uniqkey 2 Images/`). Нічого приватного в коміти.

Якщо існує `.claude/PRIVATE-CONTEXT.md`, прочитай його.

## З чого почати

- `docs/HANDOFF.md`: поточний стан, гілки, відкриті задачі.
- `docs/DECISIONS.md`: рішення і відкинуті варіанти.
- `docs/CONTENT-SOURCES.md`: звідки беруться факти і відомі розбіжності.
- `.claude/content-history.md`: історія змін текстів (локальний, append-only).

## Запуск

- Тільки сайт: `python3 .claude/case-ask-card/site.py`, далі http://localhost:8743/ (віддає `/case-atj` без `.html`, як Pages).
- `python3 -m http.server 8743` теж працює, але посилання без `.html` дають 404.
- Сайт разом з ботом: `sh .claude/case-ask-card/start.sh` (бот на 8787). **Кожне питання тут витрачає токени.**
- Тести UI: запити до `localhost:8787` і `*.quicktane.app` перехоплювати заглушкою.
- QA-скрипти: `tests/README.md` (папка не в git, локальний сайт там на 8744). Агент: `.claude/agents/portfolio-qa.md`.

## Git

- SSH до GitHub зависає. Fetch і push: `git -c credential.helper='!gh auth git-credential' <команда> https://github.com/romsvid-hub/alien_eyes-portfolio.git <гілка>`.
- Локальні `main` і `origin/*` відстають. Нова гілка: спершу fetch `main` командою вище, потім `git switch -c <назва> FETCH_HEAD`.

## Структура і сторінки

`css/`, `js/`, `assets/<сторінка>/`, `docs/`, `scripts/optimize_images.py`, `Uniqkey 2 Images/`. Локально без git: `knowledge-base/`, `.claude/`, `tests/`.

| Адреса | Файл | Стилі кейсу |
|---|---|---|
| `/` | `index.html` | `home-v2.css`, `home-scroll.css` |
| `/about` | `about.html` | `about.css` |
| `/case-uniqkey` | `case-uniqkey.html` | `case-study.css` |
| `/case-uniqkey-2` | `case-uniqkey-2.html` | `case-uniqkey-2.css` |
| `/case-atj` | `case-atj.html` | `case-atj.css`, `job-card-tailwind.css` |
| `/case-atj-2` | `case-atj-2.html` | `case-atj-2.css` |
| `/case-yoy` | `case-yoy.html` | `case-yoy.css` |
| `/case-ridi` | `case-ridi.html` | `case-ridi.css` |

Спільні джерела: Experience `js/experience-section.js`, відгуки `js/reviews.js`, наступний кейс `js/related-case.js`, навігація кейсу `js/case-nav.js`, питання чату `js/case-questions.js`.

## Ключові системи

- **Токени:** `css/tokens.css` (кольори, шрифти Sora та Inter, відступи 80/96/48/24/16/8, менші нижче 1024 і 768).
- **Акценти:** кейси в `css/case-nav.css` і `css/chat-widget.css`. Варіанти заради контрасту: кнопки `#7357FF`, фіолетовий текст хедера `#9B86FF`.
- **Типографіка:** `css/typography.css`. Нерозривний пробіл після слів з 1-3 літер пишеться прямо в HTML і JS. `text-wrap: pretty`. Рядок основного тексту до `--measure: 720px` від 1024px.
- **Рух:** `title-enter.js`, `reveal.js`, `card-motion.js`. Кожен новий рух вимикається при `prefers-reduced-motion`.
- **Скрол і snap:** Home від 1024px `mandatory` (`home-scroll.js`, `.css`); кейси `case-slides.js`, `scroll-snap-type: y proximity`. **У WebKit (Safari) snap на кейсах вимкнений.** На Home клавіша End у Safari має окремий обхід.
- **Мобільна версія:** `css/mobile.css`, `js/mobile-*.js`. Ручні переноси `br.br-desktop` діють лише на десктопі.
- **Аналітика:** `js/analytics.js` (Clarity). Не вантажиться на localhost; `?me=1` вимикає в браузері, `?me=0` вмикає.

## Чат-бот

- Фронтенд: `js/chat-widget.js`, `css/chat-widget.css`, `js/case-questions.js`.
- Бекенд: `~/alien-eyes-chat` (поза репо, **не в git**), контейнер на QuickTane, модель `claude-haiku-5-5`. Ліміти й денна стеля витрат: `src/server.js`, `src/budget.js`. Ключ тільки в змінних сервісу.
- Правила бота: `src/prompt.js`, `src/policy.js`; затверджені відповіді: `src/approved.js` (тексти чипів мають збігатися з віджетом).
- База знань: `knowledge-base/` (не в git, ніколи не публікувати); `site/` генерується зі сторінок при збірці.
- Тести: `npm test`. `npm run eval` і `npm run redteam` витрачають токени.
- Реліз: Роман сам запускає `npm run build` (плагін приватності блокує), деплой тільки `dist/`, лише з його дозволу. Режим, розмір і план QuickTane не міняти.

## Правила Романа

- Відповіді Роману українською, без тире «—». Промпти для CC приходять файлами або блоками коду.
- Push і merge тільки після явного «пуш» від Романа.
- Не створювати сторінок і фреймів у Figma без попередження. Frame у Figma міняється тільки на прохання Романа.
- Мінімальні зміни. «Краще не зробити коректив, ніж зробити коректив, який зробить візуальну помилку.» Якщо є сумнів, спитати або пропустити.
- Тексти hero у Figma (сторінка «Updates») є точним еталоном, посимвольно: регістр і переноси. Ручні переноси Романа тільки для десктопа; мобільна й планшетна адаптація на нас.
- LinkedIn є джерелом правди для посад і дат. CV оновлюється пізніше.
- Коментарі `was:` це аварійна історія, а не дефект. Вони живуть в одному append-only файлі `.claude/content-history.md`, не в HTML.
- Акценти кейсів: ATJ #C44323, ATJ 2 #3D5BAE, Uniqkey і Uniqkey 2 #475FA9, YOY #FFB800, Ridi #FF8A1F. Акцент сайту #7B61FF. Брендові кольори міняються тільки з дозволу Романа.
- Ідентичність hero кожного кейсу (зображення, шрифти, анімації) не уніфікується.
- Без нескінченних анімацій (шиммер максимум 2–3 проходи).
- Ridi лишається останнім і прихованим кейсом, доки Роман не вирішить інакше.
- Бот: факти тільки з бази знань, кейсів, CV, LinkedIn; без вигаданих метрик і NDA-деталей; відповідь мовою відвідувача; посилання тільки на якорі розділів.

### Додаткові правила (знайдені в репо й нотатках)

- Figma за замовчуванням тільки читання; читати через `get_design_context` і `get_metadata`, без скріншотів (нотатки памʼяті Claude).
- Чернетки у Figma лише після згоди: префікс «TEMP · CC ·», окрема сторінка «TEMP · Claude Code», потім видалити. Сторінку «Updates» не міняти (рішення Романа 2026-11-22).
- Для наявного контенту еталон це живий сайт: чого нема у Figma, з сайту не прибирати (рішення 2026-11-17).
- Не вигадувати контент; відділяти «є у Figma», «висновок», «рекомендація» (рішення 2026-08-25).
- Кейси не перебудовувати й не уніфікувати кодом; текст і структуру пропонувати документом (2026-11-16). У кожному Key Decision: Problem / Solution / Why.
- `/case-uniqkey`, блок «Other Screens» не чіпати.
- Сайт і бот ніколи не пишуть російською. Бот: англійська основна, українська лише на українське питання.
- Мікрокопі на сайті коротке. Чотири стартові питання чату на Home не міняти без прохання.
- Перевірки UI не витрачають токени бота.
- Перед значною зміною зберегти копію; «назад» / «UNDO» відкочує тільки останній крок. «Дешево» означає коротко і без зайвих викликів.
- Знайшов іншу проблему: скажи, але не виправляй сам. Суперечність із кодом чи макетом: зупинись і спитай. Історію git без дозволу не переписувати.
- Нову гілку, commit, push, merge, deploy робити лише з дозволу; дозвіл діє на одну задачу.

## Робочий цикл

Рішення в чаті з Claude → макети у Figma → код у CC → QA → PR → мерж тільки після «пуш».

Figma: https://www.figma.com/design/DU3fuTo8QXIJ0uMcI3jh91/Copy-portfolio
