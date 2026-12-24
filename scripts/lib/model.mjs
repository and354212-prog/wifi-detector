// 저장한 API 응답을 화면이 쓰는 모양으로 묶는다. 세는 규칙도 여기에 있다.
import { readFile, readdir, access } from 'node:fs/promises';
import { join } from 'node:path';

const G = 'https://www.genrank.com/ko-kr';
export const gCategory = (key) => `${G}/c/${key}`;
export const gQuestion = (slug) => `${G}/q/${slug}`;
export const gEntity = (slug) => `${G}/e/${encodeURIComponent(slug)}`;

const exists = (p) => access(p).then(() => true, () => false);
const json = async (p) => JSON.parse(await readFile(p, 'utf8'));

// 답변 원문에서 세는 것. 규칙은 찾은 것 페이지에 그대로 공개한다.
export const RULES = [
  // 재 보라는 말: 집에서 신호나 속도를 직접 재 보라는 문장만 센다. 리뷰어의 시험이나 제조사 측정 조건, 요금제 속도 확인은 세지 않는다.
  { id: 'measure', label: '집에서 속도나 신호를 직접 재 보라는 말', re: /(신호|속도|품질|음영\s*지역|커버리지)[^.\n]{0,12}(측정해|측정하고|재\s*보|테스트한\s*뒤|테스트해)|실제\s*측정값|(둘|설치할)\s*위치에서[^.\n]{0,24}(신호\s*세기|속도)[^.\n]{0,8}(확인|측정)|방마다[^.\n]{0,10}(측정|재\s*보)|스피드\s*테스트|speed\s*test|벤치비|fast\.com/i },
  { id: 'device', label: '폰이나 노트북 같은 연결 기기의 규격과 호환 이야기', re: /(스마트폰|휴대폰|노트북|단말기?|기기)[^.\n]{0,24}(지원(해야|하는지|하지|여부)|호환)|지원하는\s*(기기|단말)/ },
  { id: 'place', label: '공유기 자리나 벽과 거리 이야기', re: /(설치\s*위치|공유기\s*위치|중앙에|가운데에|벽\s*(이|을|두께|개수|하나)|장애물|거리(가|에)\s*(멀|따라))/ },
  { id: 'cable', label: '랜선이나 포트 규격 이야기', re: /(랜선|랜\s*케이블|CAT\.?\s?5e?|CAT\.?\s?6|기가비트\s*포트|WAN\s*포트)/i },
  { id: 'plan', label: '가입한 인터넷 속도 이야기', re: /(인터넷\s*(요금제|상품|속도)|회선\s*속도|100\s*메가|500\s*메가|기가\s*인터넷|가입\s*속도)/ },
];

// 제품군 이름으로 어림하는 분류. 제조사 페이지로 확인한 값이 own/specs.json 에 있으면 그쪽이 이긴다.
export function guessKind(name) {
  if (/deco|orbi|eero|velop|zenwifi|nest\s*wifi|메시|mesh/i.test(name)) return 'mesh';
  if (/\bRE\d|WA\d+RE|extender|익스텐더|증폭|확장기/i.test(name)) return 'extender';
  return 'router';
}
export function guessWifi(name) {
  if (/(^|[^a-z])BE\d|wi-?fi\s*7|와이파이\s*7|eero\s*pro\s*7|orbi\s*7/i.test(name)) return '7';
  if (/XE\d|6E/i.test(name)) return '6E';
  if (/AX\d|X\d{2}\b|wi-?fi\s*6|RE705X/i.test(name)) return '6';
  return null;
}
export const KIND_NAME = { router: '공유기', mesh: '메시', extender: '증폭기', isp: '인터넷 회사' };

const clean = (t) => String(t || '').replace(/\[강조 표시 (시작|끝)\]/g, '').replace(/\[\d+(,\s*\d+)*\]/g, '').replace(/\(\[[^\]]*\]\([^)]*\)\)/g, '').replace(/[*#>`_]+/g, '').replace(/\s+/g, ' ').trim();
// 맞은 자리 앞뒤로 조금만 잘라 보여 준다
const around = (t, i, len, pad = 34) => `${i > pad ? '…' : ''}${clean(t.slice(Math.max(0, i - pad), i + len + pad)).replace(/\s*\[[^\]]*$/, '').trim()}…`;
const excerpt = (t, n = 150) => { const c = clean(t); return c.length > n ? c.slice(0, n).replace(/\s\S*$/, '') + '…' : c; };

export async function load(dir) {
  if (!(await exists(join(dir, 'meta.json')))) return null;
  const meta = await json(join(dir, 'meta.json'));
  // 견본 자료는 sample/data 에 있어 한 단계 더 위의 own 을 본다.
  const own = (await exists(join(dir, '..', 'own'))) ? join(dir, '..', 'own') : join(dir, '..', '..', 'own');
  const specs = (await exists(join(own, 'specs.json'))) ? await json(join(own, 'specs.json')) : {};
  const model = { meta, week: meta.week, sample: !!meta.sample, categories: {}, questions: {}, entities: {}, surfaces: [], facts: null };

  for (const key of meta.categories) {
    const rk = await json(join(dir, 'rankings', `${key}.json`));
    const mx = await json(join(dir, 'matrix', `${key}.json`));
    const qs = await json(join(dir, 'questions', `${key}.json`));
    const ct = (await exists(join(dir, 'citations', `${key}.json`))) ? await json(join(dir, 'citations', `${key}.json`)) : { domains: [] };
    if (!model.surfaces.length) model.surfaces = mx.surfaces.filter((s) => s.role !== 'observed').map((s) => ({ id: s.model_id, name: s.name }));
    model.methodology = rk.methodology_version;
    const cells = new Map(mx.rows.map((r) => [r.slug, r]));
    const isNet = key === 'products-electronics-networking';
    const rows = rk.rankings.map((r) => {
      const m = cells.get(r.slug);
      const spec = specs[r.slug] || specs[r.name] || null;
      const e = {
        slug: r.slug, name: r.name, rank: r.rank, score: r.score, previous_rank: r.previous_rank ?? null, category: key,
        kind: isNet ? (spec?.kind || guessKind(r.name)) : 'isp',
        wifi: isNet ? (spec?.wifi || guessWifi(r.name)) : null,
        verified: !!spec?.source, source: spec?.source || null, note: spec?.note || null,
        cells: m ? m.cells.map((c) => ({ id: c.model_id, trials: c.trials, mentions: c.mentions })) : [],
        said: m ? m.cells.filter((c) => c.mentions > 0).length : null,
        asked: [], url: gEntity(r.slug),
      };
      model.entities[r.slug] = e;
      return e;
    });
    const active = qs.questions.filter((q) => q.status === 'active' && !q.region_id);
    model.categories[key] = {
      key, name: rk.category.name_ko, url: gCategory(key), week: rk.week_start, total: rk.total, rows,
      questions: active.map((q) => q.slug), window: mx.window,
      domains: (ct.domains || []).slice(0, 8).map((d) => ({ domain: d.domain, responses: d.responses, type: d.type })),
    };
    for (const q of active) model.questions[q.slug] = { slug: q.slug, text: q.text, category: key, url: gQuestion(q.slug), weeks: [], answers: [], picks: [] };
  }

  // 답변: 최신 주는 화면에, 모든 주는 세기에 쓴다
  const counts = Object.fromEntries(RULES.map((r) => [r.id, 0]));
  let total = 0, weeksSeen = new Set();
  const MEASURE = RULES.find((r) => r.id === 'measure').re;
  const perQ = new Map(), perModel = new Map(), hits = [];
  for (const q of Object.values(model.questions)) {
    const d = join(dir, 'answers', q.slug);
    if (!(await exists(d))) continue;
    const files = (await readdir(d)).filter((f) => f.endsWith('.json')).sort().reverse();
    for (const f of files) {
      const a = await json(join(d, f));
      q.weeks.push(a.week_start);
      const net = q.category === 'products-electronics-networking';
      for (const r of a.responses) {
        if (r.status !== 'ok' || !r.response_text) continue;
        const hit = RULES.filter((rule) => rule.re.test(r.response_text)).map((rule) => rule.id);
        const who = a.models.find((x) => x.model_id === r.model_id)?.name || r.model_id;
        if (net) {
          total += 1; weeksSeen.add(a.week_start); for (const id of hit) counts[id] += 1;
          const said = hit.includes('measure');
          const pq = perQ.get(q.slug) || { slug: q.slug, text: q.text, total: 0, measure: 0 }; pq.total += 1; if (said) pq.measure += 1; perQ.set(q.slug, pq);
          const pm = perModel.get(who) || { name: who, total: 0, measure: 0 }; pm.total += 1; if (said) pm.measure += 1; perModel.set(who, pm);
          if (said) { const m = MEASURE.exec(r.response_text); hits.push({ week: a.week_start, slug: q.slug, text: q.text, model: who, excerpt: around(r.response_text, m.index, m[0].length) }); }
        }
        if (a.week_start === model.week) {
          q.answers.push({ model: who, id: r.model_id, picks: r.entities.slice().sort((x, y) => x.rank - y.rank).map((e) => ({ slug: e.slug, name: e.name })), excerpt: excerpt(r.response_text), cites: r.citations.length, hit });
        }
      }
    }
    // 이번 주 이 질문에서 AI 몇 곳이 불렀는지
    const by = new Map();
    for (const a of q.answers) a.picks.forEach((p, i) => {
      const x = by.get(p.slug) || { slug: p.slug, name: p.name, said: 0, first: 0, sum: 0, who: [] };
      x.said += 1; x.sum += i + 1; if (i === 0) x.first += 1; x.who.push(a.model); by.set(p.slug, x);
    });
    q.picks = [...by.values()].sort((a, b) => b.said - a.said || a.sum / a.said - b.sum / b.said).map((p) => {
      const e = model.entities[p.slug];
      const kind = e?.kind || (q.category === 'products-electronics-networking' ? guessKind(p.name) : 'isp');
      if (e) e.asked.push({ slug: q.slug, said: p.said, who: p.who });
      return { ...p, kind, wifi: e?.wifi ?? guessWifi(p.name), verified: !!e?.verified, url: gEntity(p.slug), page: !!e };
    });
    q.answered = q.answers.length;
  }
  model.facts = {
    total, weeks: [...weeksSeen].sort(), counts, rules: RULES.map((r) => ({ id: r.id, label: r.label, pattern: r.re.source })),
    perQuestion: [...perQ.values()], perModel: [...perModel.values()].sort((a, b) => b.total - a.total),
    hits: hits.sort((a, b) => (a.week < b.week ? 1 : -1)),
  };
  return model;
}

// 화면 스크립트에 싣는 작은 묶음. 판정이 추천을 거르는 데 쓴다.
export function forClient(model) {
  const q = (slug) => {
    const x = model.questions[slug];
    return x ? { slug, text: x.text, url: x.url, answered: x.answered, picks: x.picks.slice(0, 12).map((p) => ({ slug: p.slug, name: p.name, said: p.said, kind: p.kind, wifi: p.wifi, verified: p.verified, url: p.url, page: p.page })) } : null;
  };
  const net = model.categories['products-electronics-networking'];
  return { week: model.week, sample: model.sample, surfaces: model.surfaces.length, total: net?.total || 0, questions: Object.fromEntries((net?.questions || []).map((s) => [s, q(s)])) };
}
