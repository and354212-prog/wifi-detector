// 첫 화면. 측정 도구가 먼저고, 아래에 AI가 한 답과 세어 본 것을 둔다.
import { layout, esc, enc, ICON } from './layout.mjs';
import { plate } from '../assets/chart.js';
import { forClient, KIND_NAME } from '../../scripts/lib/model.mjs';

const ROOMS = ['공유기 옆', '거실', '안방', '작은방', '부엌', '화장실'];

function asked(model) {
  if (!model) return '';
  const net = model.categories['products-electronics-networking'];
  const qs = net.questions.map((s) => model.questions[s]);
  return `<section class="below"><div class="wrap">
<h2>AI ${model.surfaces.length}곳이 이번 주 공유기 질문에 한 답</h2>
<p class="lead">같은 질문을 ${model.surfaces.map((s) => esc(s.name)).join(', ')}에 물은 결과입니다. 판정이 나오면 이 가운데 내 집 문제를 고치는 것만 남깁니다.</p>
<div class="cols">${qs.map((q) => `<div class="q"><h3><a href="q/${enc(q.slug)}/">${esc(q.text)}</a></h3>
<ul class="picks">${q.picks.slice(0, 3).map((p) => `<li><span class="name">${p.page ? `<a href="e/${enc(p.slug)}/">${esc(p.name)}</a>` : esc(p.name)}</span><span class="said">${q.answered}곳 가운데 <b>${p.said}</b>곳</span><span class="meta"><span class="tag ${p.kind}">${KIND_NAME[p.kind]}</span> <a href="${p.url}" rel="noopener">GenRank.com에서 보기</a></span></li>`).join('')}</ul></div>`).join('')}</div>
<p class="src gapped">${model.week} 주 측정. 출처 <a href="${net.url}" rel="noopener">GenRank.com ${esc(net.name)}</a>. <a href="c/${net.key}/">부른 제품 ${net.total}개 가운데 위 ${net.rows.length}개 보기</a></p>
</div></section>`;
}

function facts(model) {
  if (!model || !model.facts.total) return '';
  const f = model.facts, n = f.counts.measure;
  const zero = f.perQuestion.filter((q) => q.measure === 0);
  const zeroLine = n > 0 && zero.length && zero.length < f.perQuestion.length ? ` ${zero.map((q) => `「${esc(q.text)}」`).join(' 그리고 ')}의 답 ${zero.reduce((x, q) => x + q.total, 0)}편에는 한 편도 없었습니다.` : '';
  const rows = f.rules.slice().sort((a, b) => f.counts[a.id] - f.counts[b.id]);
  return `<section class="below"><div class="wrap">
<h2>집에서 재 보라는 말은 ${f.total}편 가운데 ${n}편입니다</h2>
<p class="lead">공유기 질문 ${f.perQuestion.length}개에 AI 서비스 ${f.perModel.length}곳이 ${f.weeks.length}주 동안 한 답 ${f.total}편을 이 사이트가 한 편씩 세었습니다. ${f.weeks[0]} 주부터 ${f.weeks[f.weeks.length - 1]} 주까지입니다.${zeroLine}${model.sample ? ' 지금 숫자는 견본 답변을 센 것이라 뜻이 없습니다.' : ''}</p>
<ul class="facts">${rows.map((r) => `<li><b>${f.counts[r.id]}<small> 편</small></b><span>${esc(r.label)}</span></li>`).join('')}</ul>
<p class="src gapped"><a href="found/">그 ${n}편과 세는 규칙 보기</a>. 답 원문의 출처는 GenRank.com이고, 세어 본 것은 이 사이트입니다.</p>
</div></section>`;
}

export function home(model) {
  const client = model ? forClient(model) : null;
  const body = `<div id="work" class="wrap work">
<section id="intro" class="intro">
<h1>공유기를 사기 전에 그 방에서 먼저 재 보세요</h1>
<p>폰을 들고 공유기 옆에서 느린 방까지 걸으면 속도가 똑딱 소리와 고도표로 그려집니다. 다 걸으면 AI가 권한 공유기 가운데 내 집 문제를 고치는 것만 남깁니다.</p>
</section>
<div id="gobox" class="go"><button id="go" class="btn primary" type="button">재기 시작</button></div>
<section id="field" class="field" aria-label="속도 고도표">
<div id="readout" class="now" hidden><output id="now" aria-live="off">0</output><span class="unit">Mbps</span><span id="say" class="say"></span></div>
<div class="plate">${plate()}</div>
<p id="status" class="status" role="status"></p>
<div id="controls" hidden>
<fieldset><legend>지금 서 있는 곳을 누르면 그 자리를 3초 동안 재서 기록합니다</legend>
<div id="rooms" class="rooms">${ROOMS.map((r) => `<button type="button" class="room" data-name="${r}">${r}</button>`).join('')}</div>
<form id="other-form" class="other"><input id="other-name" type="text" maxlength="12" placeholder="다른 곳 이름" aria-label="다른 곳 이름" autocomplete="off"><button class="btn small" type="submit">기록</button></form>
</fieldset>
<div class="row gapped">
<button id="stop" class="btn primary" type="button" disabled>그만 재고 판정 보기</button>
<button id="mute" class="btn small" type="button" aria-pressed="false">${ICON.sound}<span>소리 끄기</span></button>
</div>
</div>
<fieldset id="planbox" hidden><legend>가입한 인터넷 속도</legend><div class="seg">${[['', '모름'], ['100', '100메가'], ['500', '500메가'], ['1000', '1기가']].map(([v, t], i) => `<label><input type="radio" name="plan" value="${v}"${i === 0 ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>
</section>
<div id="notes" class="notes">
<p class="note">와이파이에 연결한 채로 누르세요. 1분 걸으면 데이터를 60MB쯤 씁니다.</p>
<p id="cell" class="warn" hidden>지금 모바일 데이터에 연결돼 있습니다. 와이파이로 바꾼 뒤 재세요.</p>
<button id="try" class="linkish" type="button">걷지 않고 견본 측정으로 판정 보기</button>
</div>
<section id="vhead" class="verdict-head" hidden aria-live="polite"><h2 id="v-title"></h2><p id="v-body"></p></section>
<section id="vrest" class="verdict-body" hidden aria-label="판정에 따른 할 일">
<div id="v-steps" class="stack"></div>
<div class="steps"><h3>다음에 할 일</h3><p>자리를 옮기거나 선을 바꾼 뒤 다시 재면 달라진 값을 바로 볼 수 있습니다.</p>
<div class="row gapped"><button id="again" class="btn small" type="button">다시 재기</button><button id="save" class="btn small" type="button">${ICON.save}<span>고도표 그림 저장</span></button></div>
<p class="src gapped">이 값은 브라우저로 잰 간이값입니다. 통신사가 보장하는 기준은 유선 측정입니다. <a href="how/">재는 법과 한계</a></p></div>
</section>
</div>
${asked(model)}
${facts(model)}`;
  return layout({
    title: '와이파이 탐지기: 공유기를 사기 전에 그 방에서 먼저 재 보세요',
    description: '집 안을 걸으며 폰이 실제로 받는 속도를 재고, AI 여섯 곳이 권한 공유기와 메시와 증폭기 가운데 내 집 문제를 고치는 것만 남깁니다. 출처 GenRank.com.',
    body, model,
    scripts: `<script id="ai" type="application/json">${JSON.stringify(client).replace(/</g, '\\u003c')}</script>\n<script type="module" src="assets/app.js"></script>`,
  });
}
