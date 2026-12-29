// Accessibility check: axe-core on every page, 1440 and 390, Chromium and WebKit.
// Run: npm run a11y   (options: --root <folder> --out <file> --pages index,about)
// Writes the automatic part of .claude/a11y-report.md; text outside the AUTO markers is kept.
// Exit code 1 when a critical or serious problem is found. Never sends anything to the chat backend.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { chromium, webkit } from 'playwright';

const REPO = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const arg = (name, fallback) => {
  const i = process.argv.indexOf('--' + name);
  return i > 0 ? process.argv[i + 1] : fallback;
};
const ROOT = path.resolve(arg('root', REPO));
const OUT = path.resolve(arg('out', path.join(REPO, '.claude/a11y-report.md')));
const PAGES = arg('pages', 'index,about,case-uniqkey,case-uniqkey-2,case-atj,case-atj-2,case-yoy,case-ridi').split(',');
const WIDTHS = [[1440, 900], [390, 844]];
const ENGINES = { chromium, webkit };
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];
const AXE = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
// Looked at and kept on purpose: listed in the report, not counted as problems
const ACCEPTED = [
  [/^label-content-name-mismatch$/, /case-card__link|a\[href\$="case-/, 'вся картка це одне посилання з назвою «View case study: …» (рішення Романа)'],
  [/^color-contrast$/, /^(?!.*__state).*(9599a0|text-gray-300|border-gray-100|\.underline)/, 'макет продукту (Job Card), не інтерфейс сайту'],
];
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.mp4': 'video/mp4' };

// like GitHub Pages: /case-atj serves case-atj.html
export const serve = (root, port = 0) => new Promise((done) => {
  const server = http.createServer((req, res) => {
    let file = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!file.startsWith(root)) return res.writeHead(403).end();
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    else if (!fs.existsSync(file) && fs.existsSync(file + '.html')) file += '.html';
    if (!fs.existsSync(file)) return res.writeHead(404).end();
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
    fs.createReadStream(file).pipe(res);
  }).listen(port, '127.0.0.1', () => done(server));
});

// Brand colours need Roman's decision; the chat and the case nav are kept as a separate list
const category = (rule, selector) => {
  if (/\.aec|\.case-nav|case-ask/.test(selector)) return 'C';
  return rule === 'color-contrast' ? 'A/B' : 'A';
};

async function check(engine, base, name, [width, height]) {
  const context = await engine.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
  await context.route(/clarity\.ms|quicktane\.app|localhost:8787/, (r) => r.abort());
  const page = await context.newPage();
  await page.goto(`${base}/${name === 'index' ? '' : name}`, { waitUntil: 'load' });
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += innerHeight * 0.8) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 400));
  });
  await page.evaluate(AXE);
  const found = await page.evaluate((tags) => axe.run(document, {
    runOnly: { type: 'tag', values: tags },
    resultTypes: ['violations', 'incomplete'],
  }).then((r) => {
    const flat = (list) => list.flatMap((rule) => rule.nodes.map((n) => ({
      rule: rule.id,
      impact: n.impact || rule.impact,
      wcag: rule.tags.filter((t) => /^wcag\d{3,}/.test(t)).map((t) => t.slice(4).split('').join('.').replace(/^(\d\.\d\.\d)\.(\d)$/, '$1$2')).join(', ') || 'best practice',
      selector: n.target.flat().join(' '),
      detail: [...n.any, ...n.all, ...n.none].map((c) => c.message).join(' ').slice(0, 260),
      data: (n.any.find((c) => c.id === 'color-contrast') || {}).data || null,
    })));
    return { violations: flat(r.violations), incomplete: flat(r.incomplete) };
  }), TAGS);
  await context.close();
  return found;
}

async function main() {
  const server = await serve(ROOT);
  const base = `http://127.0.0.1:${server.address().port}`;
  const rows = new Map();
  const review = new Map();
  await Promise.all(Object.entries(ENGINES).map(async ([engineName, type]) => {
    const browser = await type.launch();
    const jobs = PAGES.flatMap((p) => WIDTHS.map((w) => [p, w]));
    await Promise.all([0, 1, 2].map(async () => {
      for (let job; (job = jobs.shift());) {
        const [name, size] = job;
        const found = await check(browser, base, name, size);
        for (const [list, target] of [[found.violations, rows], [found.incomplete, review]]) {
          for (const v of list) {
            const key = [name, v.rule, v.selector].join('|');
            const row = target.get(key) || { page: name, ...v, where: new Set() };
            row.where.add(`${engineName} ${size[0]}`);
            target.set(key, row);
          }
        }
      }
    }));
    await browser.close();
  }));
  server.close();

  const order = ['critical', 'serious', 'moderate', 'minor'];
  const list = [...rows.values()].sort((a, b) => order.indexOf(a.impact) - order.indexOf(b.impact) || a.page.localeCompare(b.page));
  for (const r of list) r.accepted = (ACCEPTED.find(([rule, sel]) => rule.test(r.rule) && sel.test(r.selector)) || [])[2];
  const count = (level) => list.filter((r) => r.impact === level && !r.accepted).length;
  const cell = (s) => String(s).replace(/\|/g, '\\|').replace(/\s+/g, ' ');
  const summary = order.map((o) => `${o}: ${count(o)}`).join(', ');
  const auto = [
    '<!-- AUTO:START -->',
    '## Автоматична перевірка (npm run a11y)',
    '',
    `${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC. axe-core, ${PAGES.length} сторінок, 1440 і 390, Chromium і WebKit. ${summary}.`,
    '',
    '| Сторінка | Елемент | WCAG | Правило: що не так | Серйозність | Категорія | Де |',
    '|---|---|---|---|---|---|---|',
    ...list.map((r) => `| ${r.page} | \`${cell(r.selector)}\` | ${r.wcag} | ${r.rule}: ${cell(r.data?.contrastRatio ? `${r.data.fgColor} на ${r.data.bgColor}, ${r.data.contrastRatio}:1 (треба ${r.data.expectedContrastRatio})` : r.detail)} | ${r.impact} | ${r.accepted ? `прийнято: ${r.accepted}` : category(r.rule, r.selector)} | ${[...r.where].sort().join(', ')} |`),
    '',
    `Автомат не зміг вирішити (перевірити очима): ${review.size}.`,
    '<!-- AUTO:END -->',
  ].join('\n');
  const old = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '# Доступність: звіт\n\n<!-- AUTO:START --><!-- AUTO:END -->\n';
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  const slot = /<!-- AUTO:START -->[\s\S]*?<!-- AUTO:END -->/;
  fs.writeFileSync(OUT, slot.test(old) ? old.replace(slot, () => auto) : `${old}\n\n${auto}\n`);
  if (arg('json')) fs.writeFileSync(arg('json'), JSON.stringify({ violations: list, review: [...review.values()] }, (k, v) => (v instanceof Set ? [...v] : v), 1));
  console.log(summary);
  for (const r of list.filter((x) => !x.accepted)) console.log(`${r.impact}\t${r.page}\t${r.rule}\t${r.selector}\t${r.data?.contrastRatio ? `${r.data.fgColor} on ${r.data.bgColor} ${r.data.contrastRatio}` : ''}\t${r.where.size}/4`);
  console.log(`Accepted on purpose: ${list.filter((r) => r.accepted).length}`);
  console.log(`Report: ${OUT}`);
  if (count('critical') + count('serious')) process.exitCode = 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
