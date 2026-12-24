// 저장한 자료로 정적 사이트를 dist/ 에 만든다. --sample 이면 sample/data 로 만든다.
import { mkdir, writeFile, readFile, cp, rm, access } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { load } from './lib/model.mjs';
import { SITE, NAME } from '../src/templates/layout.mjs';
import { home } from '../src/templates/home.mjs';
import { category, entity, question, found, how, demo, notFound } from '../src/templates/pages.mjs';
import { HEADS } from '../src/assets/copy.js';
import { BANDS } from '../src/assets/diagnose.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const sample = process.argv.includes('--sample');
const exists = (p) => access(p).then(() => true, () => false);
const pages = [];
async function page(path, html) {
  const file = join(DIST, path.endsWith('.html') ? path : join(path, 'index.html'));
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
  pages.push({ path, html });
}

const model = await load(join(ROOT, sample ? 'sample/data' : 'data'));
if (!model) console.warn('자료가 없어 측정 도구와 안내 페이지만 만듭니다. npm run collect 뒤에 다시 빌드하세요.');
await rm(DIST, { recursive: true, force: true });
await mkdir(join(DIST, 'assets'), { recursive: true });
await cp(join(ROOT, 'src/assets'), join(DIST, 'assets'), { recursive: true });

const og = []; // [파일 이름, 제목, 아랫줄]
await page('', home(model)); og.push(['home', '공유기를 사기 전에 그 방에서 먼저 재 보세요', '걸으며 재는 와이파이 탐지기']);
await page('how/', how(model)); og.push(['how', '재는 법과 한계', '브라우저로 잰 값은 간이값입니다']);
await page('found/', found(model)); og.push(['found', model?.facts?.total ? `재 보라는 말은 ${model.facts.total}편 가운데 ${model.facts.counts.measure}편` : 'AI 답에서 찾은 것', 'AI의 공유기 추천을 한 편씩 세었습니다']);
await page('demo/', demo(model)); og.push(['demo', '시연 영상', '처음부터 끝까지 써 보는 71초']);
await page('404.html', notFound(model));
if (model) {
  for (const key of Object.keys(model.categories)) {
    const c = model.categories[key];
    await page(`c/${key}/`, category(model, key)); og.push([`c-${key}`, `AI가 부른 ${c.name}`, `${c.rows.length}개와 질문 ${c.questions.length}개`]);
    for (const e of c.rows) { await page(`e/${e.slug}/`, entity(model, e)); og.push([`e-${e.rank}-${key.slice(0, 4)}`, e.name, `${c.name} ${e.rank}번째로 많이 불림`]); }
  }
  for (const q of Object.values(model.questions)) { await page(`q/${q.slug}/`, question(model, q)); og.push([`q-${q.slug}`, q.text, `AI ${q.answered}곳의 답`]); }
}

// 검색 로봇용
const urls = pages.filter((p) => p.path !== '404.html').map((p) => `${SITE}/${p.path.split('/').map(encodeURIComponent).join('/')}`);
await writeFile(join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${u}</loc>${model ? `<lastmod>${model.meta.fetched_at.slice(0, 10)}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`);
await writeFile(join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
await writeFile(join(DIST, '.nojekyll'), '');

// 제목 글꼴: 제목과 판정 문구에 실제로 나오는 글자만
const strip = (h) => h.replace(/<[^>]+>/g, '');
let glyphs = NAME + Object.values(HEADS).join('') + BANDS.map((b) => b.name).join('') + '0123456789 .,?!·:';
for (const p of pages) for (const m of p.html.matchAll(/<(h1|h2)[^>]*>([\s\S]*?)<\/\1>|class="(?:brand|d)"[^>]*>([^<]*)</g)) glyphs += strip(m[2] || m[3] || '');
glyphs = glyphs.replace(/&amp;/g, '&').replace(/&[a-z]+;/g, '');
await writeFile(join(DIST, '.glyphs.txt'), [...new Set(glyphs)].join(''));
try { console.log(execFileSync('python3', [join(ROOT, 'scripts/fonts.py'), join(DIST, '.glyphs.txt'), join(DIST, 'assets/fonts')], { encoding: 'utf8' }).trim()); }
catch (e) { console.warn('글꼴을 줄이지 못했습니다. fonttools 와 brotli 가 있어야 합니다. 화면은 기기 글꼴로 나옵니다.'); }
await rm(join(DIST, '.glyphs.txt'), { force: true });

// 미리보기 그림과 아이콘
try {
  const { Resvg } = await import('@resvg/resvg-js');
  const font = { fontFiles: [join(ROOT, 'fonts-src/NanumMyeongjo-ExtraBold.ttf'), join(ROOT, 'fonts-src/NanumGothic-Bold.ttf')], loadSystemFonts: false, defaultFontFamily: 'NanumGothic' };
  const x = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const wrap = (t, n) => { const out = ['']; for (const w of t.split(' ')) { if ((out[out.length - 1] + ' ' + w).trim().length > n && out[out.length - 1]) out.push(w); else out[out.length - 1] = (out[out.length - 1] + ' ' + w).trim(); } return out.slice(0, 4); };
  const bands = [['#deb07c', 0, 80], ['#f1d697', 80, 150], ['#ecefac', 230, 130], ['#d3ebbf', 360, 140], ['#bfe0f2', 500, 130]];
  const card = (title, sub) => { const lines = wrap(title, 11); const size = lines.length > 3 ? 58 : 68; return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="#1f4d3a"/>${bands.map(([c, y, h]) => `<rect x="800" y="${y}" width="400" height="${h}" fill="${c}"/>`).join('')}<path d="M800 60 L880 70 L950 180 L1020 200 L1090 470 L1200 560" fill="none" stroke="#c22d1a" stroke-width="7" stroke-dasharray="20 12" stroke-linejoin="round"/><path d="M880 46 L900 80 H860 Z M1090 446 L1110 480 H1070 Z" fill="#fff" stroke="#15251c" stroke-width="4"/>${lines.map((l, i) => `<text x="64" y="${150 + i * (size + 18)}" font-family="NanumMyeongjo" font-weight="800" font-size="${size}" fill="#fff">${x(l)}</text>`).join('')}<text x="64" y="500" font-family="NanumGothic" font-weight="700" font-size="32" fill="#f1d697">${x(sub)}</text><text x="64" y="566" font-family="NanumGothic" font-weight="700" font-size="26" fill="#fff">${NAME} · 출처 GenRank.com${model ? ` · ${model.week} 주` : ''}</text></svg>`; };
  await mkdir(join(DIST, 'og'), { recursive: true });
  for (const [name, title, sub] of og) await writeFile(join(DIST, 'og', `${name}.png`), new Resvg(card(title, sub), { font }).render().asPng());
  const icon = await readFile(join(ROOT, 'src/assets/icon.svg'), 'utf8');
  await writeFile(join(DIST, 'assets/icon-180.png'), new Resvg(icon, { fitTo: { mode: 'width', value: 180 } }).render().asPng());
  console.log(`미리보기 그림 ${og.length}장`);
} catch (e) { console.warn('미리보기 그림을 만들지 못했습니다:', e.message); }
console.log(`페이지 ${pages.length}쪽을 dist/ 에 만들었습니다.${sample ? ' 견본 자료입니다.' : ''}`);
