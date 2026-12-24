// 키 없이 화면을 시험하기 위한 견본 자료를 sample/data 에 만든다. API 응답과 같은 모양이다.
// 순위 이름과 점수, 질문 문장은 GenRank.com 공개 페이지의 2026-12-20 주 값을 옮겼고,
// 답변 문장과 AI별 횟수는 화면 시험용으로 지은 것이다. 배포본은 이 자료를 쓰지 않는다.
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'sample', 'data');
const WEEK = '2026-12-20', PREV = '2026-12-13';
const save = async (rel, v) => { const p = join(OUT, rel); await mkdir(dirname(p), { recursive: true }); await writeFile(p, JSON.stringify(v, null, 1) + '\n'); };
const slug = (n) => n.toLowerCase().replace(/[()]/g, '').replace(/\s+/g, '-');
const S = [['openai/gpt-6-luna', 'ChatGPT', 25], ['naver/ai-briefing', '네이버 AI 브리핑', 23], ['anthropic/claude-haiku-5.5', 'Claude', 19], ['google/gemini-3.5-flash-lite', 'Gemini', 16], ['google/ai-overviews', '구글 AI 개요', 9], ['naver/ai-tab', '네이버 AI탭', 8]];
const surfaces = S.map(([model_id, name, weight]) => ({ model_id, name, role: 'scored', weight }));
const NET = [['TP-Link Deco BE63', 49.0], ['Deco X50', 47.0], ['ipTIME BE3600plus', 44.7], ['티피링크 RE305', 40.2], ['TP-Link RE705X', 36.7], ['TP-Link Deco BE65', 35.6], ['ipTIME AX3000PLUS', 33.8], ['ipTIME AX3000SE', 31.3], ['TP-Link Archer AX73', 30.9], ['TP-Link BE550', 28.0], ['아이피타임 AX3004R', 26.3], ['ipTIME AX3000M', 25.0], ['AX3000Q', 24.4], ['아이피타임 EXTENDER-A6T', 24.3], ['Amazon eero Pro 7', 24.2], ['ipTIME Extender-GIGA2', 23.7], ['ipTIME BE9400QCA', 23.0], ['BE5100M', 22.7], ['TP-Link Archer AX12', 21.8], ['TP-Link Archer BE230', 21.8], ['Netgear Orbi 770', 20.5], ['아이피타임 Extender-AX1500T', 20.5], ['BE5100plus', 19.8], ['BE7200M', 18.6], ['TP-Link Deco XE75', 17.7], ['티피링크 Archer BE3600', 17.0], ['티피링크 Archer AX53', 16.5], ['ipTIME AX8004M', 16.1], ['ipTIME AX2004T', 14.6], ['TP-Link Archer BE900', 14.3]];
const ISP = [['KT', 170.3], ['SK브로드밴드', 154.5], ['LG유플러스', 144.3], ['KT 지니 TV', 87.1], ['U+tv', 73.7], ['LG헬로비전', 67.0], ['딜라이브', 52.3], ['KT스카이라이프', 43.4], ['SK B tv', 39.8], ['SK텔레콤', 27.2]];
const CATS = {
  'products-electronics-networking': { name: '공유기 및 네트워크 기기', rows: NET, qs: [['budget-friendly-wi-fi-routers-ko', '가성비 좋은 와이파이 공유기는?', /AX|BE3600|BE550|BE230/i], ['wi-fi-routers-overall-ko', '가장 좋은 와이파이 공유기는?', /BE9400|BE900|AX73|BE7200|BE3600|AX8004/i], ['electronics-networking-best-general', '와이파이 증폭기 추천해 줘', /RE\d|extender/i], ['mesh-wi-fi-systems-large-homes-ko', '넓은 집에 좋은 메시 와이파이 시스템은?', /deco|orbi|eero/i]] },
  'services-telecom-internet': { name: '인터넷 및 IPTV', rows: ISP, qs: [['telecom-best-general-3', '집 인터넷 설치하려는데 어느 통신사가 좋아?', /^(KT|SK브로드밴드|LG유플러스)$/], ['telecom-internet-best-general-2', '기가 인터넷 속도 안정적인 곳 어디가 좋아?', /^(KT|SK브로드밴드|LG유플러스)$/], ['telecom-internet-transactional-general', '요금 저렴한 케이블 인터넷 업체 추천해 줘', /헬로|딜라이브|스카이/], ['telecom-internet-best-general', 'IPTV 채널이랑 콘텐츠 제일 좋은 곳 어디야?', /TV|tv/]] },
};
const TAIL = ['벽이 많은 집은 공유기 위치를 먼저 살펴보세요.', '기가 인터넷을 쓴다면 기가비트 포트인지 확인하세요.', '', '쓰는 스마트폰이 와이파이 7을 지원하는지 확인하면 좋습니다.', '', ''];
for (const [key, c] of Object.entries(CATS)) {
  const cat = { key, name_ko: c.name, name_en: key, name_ja: null, level: 3, geo_mode: 'country' };
  const ent = c.rows.map(([name, score], i) => ({ id: `sample-${key.slice(0, 4)}-${i + 1}`, slug: slug(name), name, rank: i + 1, score, previous_rank: i % 5 === 0 ? i + 2 : i + 1 }));
  await save(`rankings/${key}.json`, { category: cat, week_start: WEEK, previous_week: PREV, methodology_version: '7.2', total: key.startsWith('products') ? 50 : 34, offset: 0, rankings: ent });
  await save(`matrix/${key}.json`, { category: cat, window: { from_week: '2026-11-29', to_week: WEEK }, surfaces, rows: ent.map((e, i) => { const cells = surfaces.map((s, j) => ({ model_id: s.model_id, trials: 16, mentions: Math.max(0, Math.round(12 - i * 0.45 - ((i + j * 3) % 5) * 1.6)) })); return { id: e.id, slug: e.slug, name: e.name, rank: e.rank, pinned: false, cells, total: { trials: 96, mentions: cells.reduce((a, x) => a + x.mentions, 0) } }; }) });
  await save(`citations/${key}.json`, { category: cat, week_start: WEEK, weeks: [WEEK], domains: key.startsWith('products') ? [['iptime.com', 10], ['blog.naver.com', 8], ['tilnote.io', 5], ['product.shopping.naver.com', 4], ['tp-link.com', 4], ['youtube.com', 4]].map(([domain, responses]) => ({ domain, type: 'other', responses })) : [] });
  await save(`questions/${key}.json`, { category: cat, total: c.qs.length, questions: c.qs.map(([s, text], i) => ({ id: `sample-q-${i}`, slug: s, text, intent: 'best', status: 'active', region_id: null, first_measured_week: '2026-10-25', weeks_measured: 9 })) });
  for (const [s, text, re] of c.qs) {
    const pool = ent.filter((e) => re.test(e.name));
    for (const w of [WEEK, PREV]) {
      await save(`answers/${s}/${w}.json`, {
        question: { slug: s, text, status: 'active', intent: 'best' }, week_start: w, methodology_version: '7.2',
        models: surfaces.map((x) => ({ model_id: x.model_id, name: x.name, weight: x.weight, web_search: true })),
        responses: surfaces.map((x, j) => {
          const picks = pool.filter((_, i) => (i + j) % 4 !== 3).slice(0, 3 + (j % 3));
          return { model_id: x.model_id, status: j === 5 && w === PREV ? 'empty' : 'ok', response_text: `화면 시험용으로 지은 견본 답변입니다. ${text.replace(/\?$/, '')} 물으면 ${picks.map((p) => p.name).join(', ')} 순으로 많이 꼽습니다. ${TAIL[(j + (w === PREV ? 2 : 0)) % TAIL.length]}`, entities: picks.map((p, i) => ({ id: p.id, slug: p.slug, name: p.name, rank: i + 1 })), citations: [{ url: 'https://www.genrank.com/', domain: 'genrank.com', title: '견본 출처' }] };
        }),
      });
    }
  }
}
await save('meta.json', { week: WEEK, weeks: [WEEK, PREV], fetched_at: new Date().toISOString(), calls: 0, stale: null, api: 'GenRank.com API v2', categories: Object.keys(CATS), sample: true });
console.log('sample/data 를 만들었습니다.');
