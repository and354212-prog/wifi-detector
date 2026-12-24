// 읽는 페이지들. 카테고리, 브랜드, 질문마다 주소가 따로 있다.
import { layout, esc, enc, REPO } from './layout.mjs';
import { KIND_NAME } from '../../scripts/lib/model.mjs';

const tag = (kind) => `<span class="tag ${kind}">${KIND_NAME[kind] || kind}</span>`;
const wifi = (e) => (e.wifi ? `와이파이 ${e.wifi}${e.verified ? '' : ' <span class="src">이름으로 어림</span>'}` : '<span class="src">확인 전</span>');
const move = (e) => (e.previous_rank == null ? '새로 오름' : e.previous_rank === e.rank ? '그대로' : e.previous_rank > e.rank ? `${e.previous_rank - e.rank}칸 오름` : `${e.rank - e.previous_rank}칸 내림`);
const FIXES = {
  mesh: '먼 방만 느린 집에 맞는 종류입니다. 공유기 옆은 빠른데 벽을 지나며 속도를 잃을 때, 집 안 여러 곳에 놓아 닿는 범위를 넓힙니다. 공유기 옆에서부터 느린 집에는 맞지 않습니다.',
  extender: '먼 방 한 곳만 느린 집에 맞는 종류입니다. 지금 공유기의 신호를 받아 다시 뿌립니다. 공유기 옆에서부터 느린 집이나 100메가에 묶인 집은 이것으로 풀리지 않습니다.',
  router: '공유기 옆에서부터 느리고 유선은 멀쩡한 집에 맞는 종류입니다. 먼 방만 느린 집은 공유기 한 대를 바꿔도 벽이 그대로라 달라지기 어렵습니다.',
  isp: '인터넷 회사입니다. 가입한 속도는 공유기까지 오는 속도이고, 방에 닿는 속도는 따로 재야 압니다.',
};

export function category(model, key) {
  const c = model.categories[key];
  const net = key === 'products-electronics-networking';
  const body = `<div class="wrap page">
<p class="crumbs"><a href="../../">와이파이 탐지기</a> · AI 추천</p>
<h1>AI가 부른 ${esc(c.name)}</h1>
<p>AI 서비스 ${model.surfaces.length}곳이 질문 ${c.questions.length}개에 한 답에서 이름이 나온 순서입니다. ${c.week} 주 측정이고 전체 ${c.total}개 가운데 위에서 ${c.rows.length}개입니다. 많이 불린 순서이지 품질이나 판매 순위가 아닙니다. 출처 <a href="${c.url}" rel="noopener">GenRank.com ${esc(c.name)}</a>.</p>
${net ? '<p>어느 것을 봐야 하는지는 집마다 다릅니다. <a href="../../">먼저 그 방에서 재 보면</a> 종류가 정해집니다.</p>' : ''}
<h2>질문</h2>
<ul>${c.questions.map((s) => `<li><a href="../../q/${enc(s)}/">${esc(model.questions[s].text)}</a></li>`).join('')}</ul>
<h2>부른 순서</h2>
<div class="tablewrap"><table><thead><tr><th class="n">순위</th><th>이름</th>${net ? '<th class="w">종류</th><th class="w">세대</th>' : ''}<th class="n">부른 AI</th><th class="n">점수</th><th class="w">지난주 대비</th></tr></thead><tbody>
${c.rows.map((e) => `<tr><td class="n">${e.rank}</td><td><a href="../../e/${enc(e.slug)}/">${esc(e.name)}</a><span class="sub">${net ? `${tag(e.kind)} ${wifi(e)} ` : ''}<span class="mv">${net ? '· ' : ''}${move(e)}</span></span></td>${net ? `<td class="w">${tag(e.kind)}</td><td class="w">${wifi(e)}</td>` : ''}<td class="n">${e.said ?? ''}${e.said != null ? `/${e.cells.length}` : ''}</td><td class="n">${(+e.score).toFixed(1)}</td><td class="w">${move(e)}</td></tr>`).join('\n')}
</tbody></table></div>
<p class="src">부른 AI는 ${c.window.from_week} 주부터 ${c.window.to_week} 주까지 넉 주 동안 한 번이라도 이름을 말한 서비스 수입니다. 점수는 GenRank.com 점수이고 같은 카테고리 안에서만 견줄 수 있습니다.</p>
${c.domains.length ? `<h2>답이 인용한 곳</h2><p>${c.domains.map((d) => `${esc(d.domain)} ${d.responses}편`).join(', ')}. ${c.week} 주, 출처 GenRank.com.</p>` : ''}
</div>`;
  return layout({ path: `c/${key}/`, title: `AI가 부른 ${c.name} ${c.rows.length}개`, description: `AI 서비스 ${model.surfaces.length}곳이 ${c.name} 질문에 부른 이름과 종류. ${c.week} 주 측정, 출처 GenRank.com.`, og: `og/c-${key}.png`, current: 'ai', body, model });
}

export function entity(model, e) {
  const c = model.categories[e.category];
  const names = new Map(model.surfaces.map((s) => [s.id, s.name]));
  const body = `<div class="wrap page">
<p class="crumbs"><a href="../../">와이파이 탐지기</a> · <a href="../../c/${c.key}/">AI가 부른 ${esc(c.name)}</a></p>
<h1>${esc(e.name)}</h1>
<p>${tag(e.kind)} ${e.category === 'products-electronics-networking' ? wifi(e) + '. ' : ''}${esc(c.name)} ${c.total}개 가운데 ${e.rank}번째로 많이 불렸습니다. 지난주 대비 ${move(e)}. ${c.week} 주 측정, 출처 <a href="${e.url}" rel="noopener">GenRank.com의 ${esc(e.name)} 페이지</a>.</p>
<h2>어떤 집에 맞나</h2>
<p>${FIXES[e.kind]}</p>
${e.verified ? `<p class="src">규격은 <a href="${esc(e.source)}" rel="noopener">제조사 페이지</a>로 확인했습니다.${e.note ? ' ' + esc(e.note) : ''}</p>` : e.category === 'products-electronics-networking' ? '<p class="src">종류와 세대는 제품 이름으로 어림한 것이고 제조사 페이지로는 아직 확인하지 못했습니다.</p>' : ''}
<p><a class="btn small" href="../../">내 집이 어느 쪽인지 재 보기</a></p>
<h2>어느 AI가 불렀나</h2>
<div class="tablewrap"><table><thead><tr><th>AI 서비스</th><th class="n">말한 답</th><th class="n">물은 답</th></tr></thead><tbody>
${e.cells.map((x) => `<tr><td>${esc(names.get(x.id) || x.id)}</td><td class="n">${x.mentions}</td><td class="n">${x.trials}</td></tr>`).join('\n')}
</tbody></table></div>
<p class="src">${c.window.from_week} 주부터 ${c.window.to_week} 주까지 넉 주 동안 이 카테고리 질문에 한 답 가운데 이 이름이 나온 답의 수입니다. 횟수만 싣고 비율로 바꾸지 않았습니다.</p>
${e.asked.length ? `<h2>이번 주 어느 질문에서 나왔나</h2><ul>${e.asked.map((a) => `<li><a href="../../q/${enc(a.slug)}/">${esc(model.questions[a.slug].text)}</a> ${a.who.map(esc).join(', ')}</li>`).join('')}</ul>` : ''}
</div>`;
  return layout({ path: `e/${e.slug}/`, title: `${e.name}은 어떤 집에 맞나`, description: `${e.name}은 ${KIND_NAME[e.kind]}입니다. AI 서비스 ${e.said ?? 0}곳이 불렀고 ${c.name} ${e.rank}번째. ${c.week} 주 측정, 출처 GenRank.com.`, og: `og/e-${e.rank}-${e.category.slice(0, 4)}.png`, current: 'ai', body, model });
}

export function question(model, q) {
  const c = model.categories[q.category];
  const body = `<div class="wrap page">
<p class="crumbs"><a href="../../">와이파이 탐지기</a> · <a href="../../c/${c.key}/">AI가 부른 ${esc(c.name)}</a></p>
<h1>${esc(q.text)}</h1>
<p>이 질문을 AI 서비스 ${model.surfaces.length}곳에 물었고 ${q.answered}곳이 답했습니다. ${model.week} 주 측정, 답 전문은 <a href="${q.url}" rel="noopener">GenRank.com의 질문 페이지</a>에 있습니다.</p>
<h2>많이 부른 순서</h2>
<ul class="picks">${q.picks.slice(0, 10).map((p) => `<li><span class="name">${p.page ? `<a href="../../e/${enc(p.slug)}/">${esc(p.name)}</a>` : esc(p.name)}</span><span class="said">${q.answered}곳 가운데 <b>${p.said}</b>곳</span><span class="meta">${tag(p.kind)} ${p.who.map(esc).join(', ')} · <a href="${p.url}" rel="noopener">GenRank.com에서 보기</a></span></li>`).join('')}</ul>
<h2>AI마다 한 답</h2>
<div class="answers">${q.answers.map((a) => `<div><h3>${esc(a.model)} <span>인용 ${a.cites}곳</span></h3><blockquote>${esc(a.excerpt)}</blockquote><p class="src">부른 순서: ${a.picks.map((p) => esc(p.name)).join(', ') || '없음'}</p></div>`).join('')}</div>
<p class="src">답은 앞부분만 옮겼습니다. 출처 GenRank.com.</p>
<p><a class="btn small" href="../../">이 답이 내 집에 맞는지 재 보기</a></p>
</div>`;
  return layout({ path: `q/${q.slug}/`, title: q.text, description: `${q.text} AI 서비스 ${q.answered}곳의 답과 많이 부른 순서. ${q.picks.slice(0, 3).map((p) => p.name).join(', ')}. ${model.week} 주 측정, 출처 GenRank.com.`, og: `og/q-${q.slug}.png`, current: 'ai', body, model });
}

export function found(model) {
  const f = model?.facts;
  const n = f ? f.counts.measure : 0;
  const rows = f ? f.rules.slice().sort((a, b) => f.counts[a.id] - f.counts[b.id]) : [];
  const body = `<div class="wrap page">
<p class="crumbs"><a href="../">와이파이 탐지기</a></p>
<h1>${f && f.total ? `집에서 재 보라는 말은 ${f.total}편 가운데 ${n}편입니다` : 'AI 답에서 찾은 것'}</h1>
${f && f.total ? `<p>공유기 질문 ${f.perQuestion.length}개에 AI 서비스 ${f.perModel.length}곳이 한 답 ${f.total}편을 한 편씩 세었습니다. ${f.weeks[0]} 주부터 ${f.weeks[f.weeks.length - 1]} 주까지 ${f.weeks.length}주 치입니다.${model.sample ? ' 지금 숫자는 견본 답변을 센 것이라 뜻이 없습니다.' : ''}</p>
<p>답 원문은 GenRank.com API의 질문 결과에서 받았고, 세는 일은 이 사이트가 했습니다. GenRank.com이 낸 결과가 아닙니다. 출처 <a href="${model.categories['products-electronics-networking'].url}" rel="noopener">GenRank.com</a>.</p>
<div class="tablewrap"><table><thead><tr><th>세는 것</th><th class="n">나온 답</th><th class="n">전체</th></tr></thead><tbody>
${rows.map((r) => `<tr><td>${esc(r.label)}</td><td class="n">${f.counts[r.id]}</td><td class="n">${f.total}</td></tr>`).join('\n')}
</tbody></table></div>
<h2>재 보라고 한 답 ${n}편</h2>
${f.hits.length ? `<ul class="hits">${f.hits.map((h) => `<li><p><b>${esc(h.model)}</b> · ${h.week} 주 · <a href="../q/${enc(h.slug)}/">${esc(h.text)}</a></p><p class="quote">${esc(h.excerpt)}</p><p class="src"><a href="${model.questions[h.slug].url}" rel="noopener">GenRank.com에서 이 질문 보기</a></p></li>`).join('')}</ul>` : '<p>이 기간에는 한 편도 없었습니다.</p>'}
<h2>질문마다</h2>
<div class="tablewrap"><table><thead><tr><th>질문</th><th class="n">재 보라는 말</th><th class="n">센 답</th></tr></thead><tbody>
${f.perQuestion.map((q) => `<tr><td><a href="../q/${enc(q.slug)}/">${esc(q.text)}</a></td><td class="n">${q.measure}</td><td class="n">${q.total}</td></tr>`).join('\n')}
</tbody></table></div>
<h2>AI 서비스마다</h2>
<p>측정 주마다 물은 서비스가 조금씩 달라 센 답의 수가 다릅니다.</p>
<div class="tablewrap"><table><thead><tr><th>AI 서비스</th><th class="n">재 보라는 말</th><th class="n">센 답</th></tr></thead><tbody>
${f.perModel.map((m) => `<tr><td>${esc(m.name)}</td><td class="n">${m.measure}</td><td class="n">${m.total}</td></tr>`).join('\n')}
</tbody></table></div>
<h2>세는 규칙</h2>
<p>답 한 편에 아래 글자 무늬가 한 번이라도 있으면 그 답을 한 편으로 셉니다. 재 보라는 말의 규칙은 답 ${f.total}편에서 측정, 테스트, 신호 세기 같은 낱말이 든 문장을 모두 읽어 보고 맞췄습니다. 리뷰어가 제품을 시험했다는 문장, 제조사 측정 조건, 요금제 속도를 확인하라는 문장은 세지 않습니다. 그래도 글자 맞춤이라 놓치거나 잘못 센 답이 있을 수 있습니다.</p>
<ul>${f.rules.map((r) => `<li>${esc(r.label)}<br><code>${esc(r.pattern)}</code></li>`).join('')}</ul>` : '<p>GenRank.com 자료를 받은 뒤에 채워집니다.</p>'}
</div>`;
  return layout({ path: 'found/', title: f && f.total ? `AI의 공유기 추천 ${f.total}편에서 재 보라는 말은 ${n}편` : 'AI의 공유기 추천에서 찾은 것', description: f && f.total ? `AI 서비스 ${f.perModel.length}곳이 공유기 질문에 한 답 ${f.total}편을 한 편씩 세어 보니, 집에서 직접 재 보라는 말은 ${n}편이었습니다. 출처 GenRank.com.` : 'AI 서비스가 공유기 질문에 한 답을 한 편씩 세어 봅니다. 출처 GenRank.com.', og: 'og/found.png', current: 'found', body, model });
}

export function how(model) {
  const body = `<div class="wrap page">
<p class="crumbs"><a href="../">와이파이 탐지기</a></p>
<h1>재는 법과 한계</h1>
<p>이 도구는 Cloudflare가 공개한 속도 측정 지점 speed.cloudflare.com에서 파일을 내려받는 데 걸린 시간으로 속도를 잽니다. 걷는 동안에는 작은 파일을 0.5초마다 받고, 방 이름을 누르면 네 줄기로 3초쯤 받아 처음 0.4초를 버린 값을 기록합니다.</p>
<h2>간이값입니다</h2>
<p>브라우저로 잰 값이라 전용 프로그램보다 낮게 나올 수 있고, 같은 자리에서도 잴 때마다 조금씩 다릅니다. 그래서 판정은 값 하나가 아니라 공유기 옆과 먼 방의 비율을 주로 봅니다.</p>
<p>통신사가 속도를 보장하는 기준은 랜선으로 잰 값이고, 최저 보장 속도는 가입 속도의 절반입니다. 와이파이 속도는 보장 대상이 아닙니다. 이 도구의 값으로 통신사에 보상을 청할 수는 없습니다.</p>
<h2>색띠의 기준</h2>
<p>5메가 아래는 물 아래로 그립니다. 유튜브가 밝힌 1080p 영상 권장 속도가 5메가입니다. 25메가부터는 4K 영상 한 편이 편한 중턱으로 봅니다. 유튜브의 4K 권장 속도 20메가에 여유를 둔 값입니다. 세로 눈금은 로그 눈금이라 1에서 10까지와 100에서 1000까지의 높이가 같습니다.</p>
<h2>판정 규칙</h2>
<ul>
<li>500메가 이상 상품인데 공유기 옆이 80에서 100메가 사이면 100메가 규격에 묶인 것으로 봅니다.</li>
<li>가장 느린 방이 25메가 이상이면 사지 않아도 된다고 봅니다.</li>
<li>공유기 옆이 50메가 이상인데 가장 느린 방이 그 35퍼센트에 못 미치면 자리 문제로 봅니다.</li>
<li>그 밖에 느린 방이 있으면 들어오는 선이나 공유기 문제로 봅니다.</li>
</ul>
<p>규칙은 <a href="${REPO}/blob/main/src/assets/diagnose.js" rel="noopener">코드</a>에 그대로 있습니다.</p>
<h2>데이터와 개인정보</h2>
<p>1분 걸으면 데이터를 60MB쯤 쓰고, 300MB를 쓰면 스스로 멈춥니다. 잰 값은 이 브라우저에만 저장되고 어디로도 보내지 않습니다. 내려받기 요청은 Cloudflare로 가므로 Cloudflare는 접속한 주소를 볼 수 있습니다.</p>
<h2>AI 추천 자료</h2>
<p>AI가 부른 이름과 답은 GenRank.com API v2에서 주마다 받아 저장한 것입니다. ${model ? `지금 보이는 자료는 ${model.week} 주 측정입니다.` : ''} 많이 불린 순서이고 품질이나 판매 순위가 아닙니다. 종류와 와이파이 세대는 제조사 페이지로 확인한 것과 제품 이름으로 어림한 것을 구분해 적었습니다.</p>
</div>`;
  return layout({ path: 'how/', title: '재는 법과 한계', description: '와이파이 탐지기가 속도를 재는 방법, 간이값인 까닭, 색띠와 판정 규칙, 데이터 사용량과 개인정보.', og: 'og/how.png', current: 'how', body, model });
}

export function demo(model) {
  const body = `<div class="wrap page">
<p class="crumbs"><a href="../">와이파이 탐지기</a></p>
<h1>시연 영상</h1>
<p>이 사이트를 휴대폰 폭 브라우저로 처음부터 끝까지 써 보는 71초짜리 영상입니다. 소리를 켜면 속도에 따라 촘촘해지는 똑딱 소리가 들립니다.</p>
<video class="video" controls playsinline preload="metadata" poster="../assets/demo-poster.jpg" width="540" height="960"><source src="../assets/demo.mp4" type="video/mp4">영상을 틀 수 없는 브라우저입니다. <a href="../assets/demo.mp4">파일로 받기</a></video>
<h2>영상에 나오는 것</h2>
<p>AI 답에서 재 보라는 말을 센 결과로 시작합니다. 이어서 재기 시작을 누르고 공유기 옆, 거실, 작은방 순서로 속도를 기록합니다. 판정이 한 문장으로 나오고, 고도표의 가장 가파른 구간에 빗금이 쳐지고, 요금제를 고르면 그 속도에 선이 그어집니다. 마지막에 AI가 부른 제품 가운데 이 집을 고치는 종류만 남는 것을 보여 줍니다.</p>
<h2>어떻게 찍었나</h2>
<p>공개된 이 주소를 자동 브라우저로 실제로 눌러 가며 찍었습니다. 방을 옮기는 것은 브라우저의 연결 속도를 430메가, 200메가, 9메가쯤으로 바꿔 흉내 냈고 영상 자막에도 그렇게 적었습니다. 화면의 값은 그 연결로 측정 지점에서 실제로 내려받아 잰 값입니다. 똑딱 소리는 화면에서 눈금이 찍힌 시각에 사이트와 같은 파형으로 얹었습니다. 찍는 스크립트는 <a href="${REPO}/tree/main/scripts/demo" rel="noopener">코드 저장소</a>에 있습니다.</p>
<p class="src">AI 추천 자료의 출처는 GenRank.com입니다.</p>
</div>`;
  return layout({ path: 'demo/', title: '와이파이 탐지기 시연 영상', description: '와이파이 탐지기를 휴대폰 폭으로 처음부터 끝까지 써 보는 71초 시연 영상입니다. 출처 GenRank.com.', og: 'og/demo.png', current: '', body, model });
}

export function notFound(model) {
  const base = process.env.BASE_PATH || '/wifi-detector/';
  return layout({ path: '404.html', base, title: '없는 주소입니다', description: '찾는 페이지가 없습니다.', body: `<div class="wrap page"><h1>이 주소에는 지도가 없습니다</h1><p>주소가 바뀌었거나 잘못 들어왔습니다.</p><p><a class="btn small" href="${base}">첫 화면으로 가기</a></p></div>`, model });
}
