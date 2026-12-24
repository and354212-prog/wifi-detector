// GenRank.com API v2에서 이 사이트가 쓰는 응답만 받아 data/ 에 저장한다.
// 키는 환경 변수 GENRANK_API_KEY 로만 읽는다. 저장소와 화면 어디에도 적지 않는다.
// 쓰는 경로: /runs, /categories/{key}/rankings, /categories/{key}/matrix,
//           /categories/{key}/questions, /categories/{key}/citations, /questions/{slug}/results
import { mkdir, readFile, writeFile, access } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DATA = join(ROOT, 'data');
// 시험할 때만 내 컴퓨터의 흉내 서버로 돌릴 수 있다. 키가 다른 곳으로 나가지 않게 127.0.0.1 주소만 받는다.
const LOCAL = /^http:\/\/127\.0\.0\.1:\d+\//.test(process.env.GENRANK_API_BASE || '');
const BASE = LOCAL ? process.env.GENRANK_API_BASE.replace(/\/$/, '') : 'https://www.genrank.com/api/v2';
const KEY = process.env.GENRANK_API_KEY;
export const CATEGORIES = ['products-electronics-networking', 'services-telecom-internet'];
const WEEKS = 9; // 답변 원문을 세는 창
const GAP_MS = LOCAL ? Number(process.env.GENRANK_GAP_MS || 2300) : 2300; // 대회 키는 분당 30건. 여유를 둔다.
const force = process.argv.includes('--force');

const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
const exists = (p) => access(p).then(() => true, () => false);
const readJson = async (p, fallback) => (await exists(p)) ? JSON.parse(await readFile(p, 'utf8')) : fallback;
async function save(rel, value) {
  const p = join(DATA, rel);
  await mkdir(dirname(p), { recursive: true });
  await writeFile(p, JSON.stringify(value, null, 1) + '\n');
}

let calls = 0, stale = null, last = 0;
async function api(path, params = {}) {
  const url = new URL(BASE + path);
  for (const [k, v] of Object.entries({ language: 'ko', ...params })) if (v != null) url.searchParams.set(k, v);
  for (let attempt = 0; attempt < 4; attempt++) {
    const wait = GAP_MS - (Date.now() - last);
    if (wait > 0) await sleep(wait);
    last = Date.now(); calls += 1;
    let res;
    try { res = await fetch(url, { headers: { Authorization: `Bearer ${KEY}`, Accept: 'application/json' } }); }
    catch (e) { console.warn(`연결 실패 ${path}: ${e.message}`); await sleep(5000); continue; }
    if (res.headers.get('x-genrank-stale')) stale = res.headers.get('x-genrank-stale');
    if (res.status === 200) return res.json();
    const body = await res.json().catch(() => ({}));
    if (res.status === 429 && body.code === 'RATE_LIMITED') { await sleep(Math.min(70, (body.retry_after_seconds || 30) + 1) * 1000); continue; }
    if (res.status === 429) { const e = new Error(body.error || '한도를 다 썼습니다'); e.code = 'QUOTA_EXCEEDED'; throw e; }
    if (res.status === 503) { await sleep(Math.min(60, Number(res.headers.get('retry-after')) || 10) * 1000); continue; }
    const e = new Error(`${res.status} ${body.code || ''} ${body.error || ''} ${path}`); e.code = body.code; e.status = res.status; throw e;
  }
  throw new Error(`네 번 시도했지만 받지 못했습니다: ${path}`);
}

// 답변은 화면과 세기에 쓰는 것만 남긴다
const trim = (r) => ({
  question: { slug: r.question.slug, text: r.question.text, status: r.question.status, intent: r.question.intent },
  week_start: r.week_start,
  methodology_version: r.methodology_version,
  models: (r.models || []).map((m) => ({ model_id: m.model_id, name: m.name, weight: m.weight, web_search: m.web_search })),
  responses: (r.responses || []).map((x) => ({
    model_id: x.model_id, status: x.status, response_text: x.response_text || '',
    entities: (x.entities || []).map((e) => ({ id: e.id, slug: e.slug, name: e.name, rank: e.rank })),
    citations: (x.citations || []).map((c) => ({ url: c.url, domain: c.domain, title: c.title })),
  })),
});

async function main() {
  if (!KEY) { console.log('GENRANK_API_KEY 가 없어 수집을 건너뜁니다. 저장해 둔 자료를 그대로 씁니다.'); return; }
  const meta = await readJson(join(DATA, 'meta.json'), {});
  const runs = await api('/runs', { scope: 'national', weeks: 12 });
  const done = runs.runs.filter((r) => r.status === 'completed').map((r) => r.week_start).sort().reverse();
  if (!done.length) { console.log('끝난 측정 주가 없습니다.'); return; }
  const week = done[0];
  if (meta.week === week && !force) { console.log(`새 측정 주가 없습니다. 저장된 주 ${week}`); return; }
  console.log(`측정 주 ${week} 를 받습니다.`);

  const questions = [];
  try {
    for (const key of CATEGORIES) {
      await save(`rankings/${key}.json`, await api(`/categories/${key}/rankings`, { limit: 50 }));
      await save(`matrix/${key}.json`, await api(`/categories/${key}/matrix`, { limit: 50 }));
      await save(`citations/${key}.json`, await api(`/categories/${key}/citations`, { limit: 12, urls: 2 }));
      const q = await api(`/categories/${key}/questions`, { limit: 50 });
      await save(`questions/${key}.json`, q);
      for (const x of q.questions) if (x.status === 'active' && !x.region_id) questions.push({ slug: x.slug, key });
    }
    for (const w of done.slice(0, WEEKS)) {
      for (const { slug } of questions) {
        const rel = `answers/${slug}/${w}.json`;
        if (await exists(join(DATA, rel))) continue;
        try { await save(rel, trim(await api(`/questions/${slug}/results`, { week: w }))); }
        catch (e) { if (e.code === 'WEEK_NOT_MEASURED' || e.status === 404) continue; throw e; }
      }
    }
  } catch (e) {
    if (e.code !== 'QUOTA_EXCEEDED') throw e;
    console.warn(`한도에 닿아 여기서 멈춥니다. 받은 데까지 저장했습니다. ${e.message}`);
    return; // meta 를 고치지 않아 다음 실행이 이어서 받는다
  }
  await save('meta.json', { week, weeks: done.slice(0, WEEKS), fetched_at: new Date().toISOString(), calls, stale, api: 'GenRank.com API v2', categories: CATEGORIES });
  console.log(`끝. 호출 ${calls}건, 질문 ${questions.length}개.`);
}

main().catch((e) => { console.error(e.message); process.exit(1); });
