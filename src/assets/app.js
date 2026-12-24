// 첫 화면의 측정 도구. 걷는 측정, 방 기록, 판정, AI 추천 거르기.
import { walk, spot } from './engine.js';
import { diagnose, bandOf, round, clickRate, QUESTION_FOR } from './diagnose.js';
import { W, L, R, X0, X1, y } from './chart.js';
import { verdictCopy, ERRORS } from './copy.js';
import * as sound from './sound.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const NS = 'http://www.w3.org/2000/svg';
const AI = JSON.parse($('ai').textContent || 'null');
const ROOT = document.documentElement.dataset.root || './';
const KIND = { mesh: '메시', extender: '증폭기', router: '공유기' };

const st = { on: false, t0: 0, samples: [], ticks: [], spots: [], smooth: 0, walker: null, busy: false, sample: false, plan: null, end: 0 };
const el = { go: $('go'), now: $('now'), say: $('say'), status: $('status'), controls: $('controls'), rooms: $('rooms'), mute: $('mute'), stop: $('stop'), work: $('work'), vhead: $('vhead'), vrest: $('vrest'), gobox: $('gobox'), notes: $('notes'), trail: $('p-trail'), ticks: $('p-ticks'), pegs: $('p-pegs'), ref: $('p-ref'), cliff: $('p-cliff'), hint: $('p-hint'), intro: $('intro') };

const elapsed = () => (st.end || performance.now()) / 1000 - st.t0;
const span = () => Math.max(st.end ? 6 : 30, elapsed());
const x = (t) => X0 + (t / span()) * (X1 - X0);
// 선 위의 값. 눈금이 선에서 떠 보이지 않게 두 표본 사이를 로그 눈금으로 잇는다.
function valueAt(t) {
  const a = st.samples; if (!a.length) return 0;
  if (t <= a[0].t) return a[0].mbps;
  for (let i = 1; i < a.length; i++) if (t <= a[i].t) { const k = (t - a[i - 1].t) / Math.max(0.001, a[i].t - a[i - 1].t); return Math.exp(Math.log(a[i - 1].mbps) * (1 - k) + Math.log(a[i].mbps) * k); }
  return a[a.length - 1].mbps;
}
const say = (msg, bad) => { el.status.textContent = msg || ''; el.status.classList.toggle('bad', !!bad); };

function draw() {
  el.trail.setAttribute('points', st.samples.map((s) => `${x(s.t).toFixed(1)},${y(s.mbps).toFixed(1)}`).join(' '));
  el.ticks.innerHTML = st.ticks.map((k) => { const X = x(k.t).toFixed(1), Y = y(valueAt(k.t)); return `<path class="tick" d="M${X} ${(Y - 3).toFixed(1)}V${(Y - 9).toFixed(1)}"/>`; }).join('');
}
function drawPegs() {
  el.pegs.innerHTML = st.spots.map((s) => {
    const X = x(s.t), Y = y(s.mbps), up = Y > 70;
    const anchor = X > W - 56 ? 'end' : 'middle', tx = anchor === 'start' ? X - 6 : anchor === 'end' ? X + 6 : X;
    return `<g class="peg"><path d="M${X} ${Y - 8}L${X + 7} ${Y + 4}H${X - 7}Z"/><circle cx="${X}" cy="${Y}" r="1.6"/>` +
      `<text x="${tx}" y="${up ? Y - 26 : Y + 20}" text-anchor="${anchor}">${esc(s.name)}</text><text class="v" x="${tx}" y="${up ? Y - 13 : Y + 34}" text-anchor="${anchor}">${round(s.mbps)}</text></g>`;
  }).join('');
}

function onSample(s) {
  st.smooth = st.smooth ? st.smooth * 0.55 + s.mbps * 0.45 : s.mbps;
  st.samples.push({ t: elapsed(), mbps: st.smooth });
  const b = bandOf(st.smooth);
  el.now.textContent = round(st.smooth);
  el.say.textContent = `${b.name}. ${b.say}.`;
  sound.setRate(clickRate(st.smooth));
  draw(); drawPegs();
}
function onTick() {
  if (!st.on || st.busy || !st.smooth) return;
  st.ticks.push({ t: elapsed(), mbps: st.smooth });
  if (st.ticks.length > 500) st.ticks.shift();
  draw();
}
function onError(e) {
  say(ERRORS[e.code] || ERRORS.bad, true);
  if (e.code !== 'budget') { st.on = false; st.walker && st.walker.stop(); sound.stop(); el.gobox.hidden = false; el.go.textContent = '다시 재기 시작'; el.work.className = 'wrap work'; el.controls.hidden = true; }
}
const startWalk = () => { st.walker = walk({ onSample, onError }); };

function begin() {
  Object.assign(st, { on: true, t0: performance.now() / 1000, samples: [], ticks: [], spots: [], smooth: 0, busy: false, sample: false, end: 0 });
  el.hint.textContent = ''; el.cliff.innerHTML = ''; el.ref.innerHTML = ''; el.pegs.innerHTML = '';
  el.vhead.hidden = el.vrest.hidden = true; el.controls.hidden = false; el.gobox.hidden = el.intro.hidden = el.notes.hidden = true;
  el.work.className = 'wrap work is-walking'; $('readout').hidden = false; $('planbox').hidden = false;
  [...el.rooms.querySelectorAll('.room')].forEach((b) => { b.className = 'room'; b.innerHTML = esc(b.dataset.name); });
  el.stop.disabled = true;
  say('재는 중입니다. 공유기 옆에 서서 공유기 옆을 누르세요.');
  sound.start(onTick); startWalk();
  $('field').scrollIntoView({ block: 'start' });
}

async function record(btn) {
  if (!st.on || st.busy) return;
  st.busy = true; st.walker && st.walker.stop();
  btn.setAttribute('aria-busy', 'true'); say(`${btn.dataset.name}에서 3초 동안 재는 중입니다. 그대로 서 계세요.`);
  let mbps = 0;
  try {
    const r = await spot({ onProgress: (p) => { el.now.textContent = round(p.mbps); sound.setRate(clickRate(p.mbps)); } });
    mbps = r.mbps;
  } catch (e) {
    if (e.code === 'slow') mbps = 0.5; else { btn.removeAttribute('aria-busy'); st.busy = false; return onError(e); }
  }
  btn.removeAttribute('aria-busy');
  const name = btn.dataset.name;
  st.spots = st.spots.filter((s) => s.name !== name);
  st.spots.push({ name, mbps, near: name === '공유기 옆', t: elapsed() });
  st.smooth = mbps; st.samples.push({ t: elapsed(), mbps });
  el.now.textContent = round(mbps); el.say.textContent = `${bandOf(mbps).name}. ${bandOf(mbps).say}.`;
  btn.className = `room is-${bandOf(mbps).id}`; btn.innerHTML = `${esc(name)} <span class="v">${round(mbps)}</span>`;
  el.stop.disabled = st.spots.length < 2;
  say(st.spots.length < 2 ? `${name} ${round(mbps)}메가. 이제 느린 방으로 걸어가서 그 방을 누르세요.` : `${name} ${round(mbps)}메가. 더 재거나 판정을 보세요.`);
  draw(); drawPegs();
  st.busy = false; if (st.on) startWalk();
}

function pickRows(keys) {
  if (!AI) return '';
  const seen = new Set(); let out = '';
  for (const k of keys) {
    const q = AI.questions[QUESTION_FOR[k]]; if (!q) continue;
    const want = k === 'budget' ? 'router' : k;
    const rows = q.picks.filter((p) => p.kind === want && !seen.has(p.slug)).slice(0, 3);
    if (!rows.length) continue;
    rows.forEach((p) => seen.add(p.slug));
    out += `<p class="picks-q">질문 <a href="${ROOT}q/${encodeURIComponent(q.slug)}/">${esc(q.text)}</a></p><ul class="picks">${rows.map((p) => `<li><span class="name">${p.page ? `<a href="${ROOT}e/${encodeURIComponent(p.slug)}/">${esc(p.name)}</a>` : esc(p.name)}</span>` +
      `<span class="said">${q.answered}곳 가운데 <b>${p.said}</b>곳</span>` +
      `<span class="meta"><span class="tag ${p.kind}">${KIND[p.kind]}</span> ${p.wifi ? `와이파이 ${p.wifi}${p.verified ? '' : ', 이름으로 어림'} · ` : ''}<a href="${p.url}" rel="noopener">GenRank.com에서 보기</a></span></li>`).join('')}</ul>`;
  }
  if (!out) return '';
  return out + `<p class="src gapped">${AI.week} 주 측정. 출처 GenRank.com. AI가 많이 부른 순서이고 품질이나 판매 순위가 아닙니다.${AI.sample ? ' 지금 보이는 목록은 견본 자료입니다.' : ''}</p>`;
}

function showVerdict() {
  if (st.on) { st.on = false; st.walker && st.walker.stop(); sound.stop(); st.end = performance.now(); }
  const d = diagnose(st.spots, st.plan);
  const c = verdictCopy(d, AI ? AI.total : 0);
  const band = d.worst ? bandOf(d.worst.mbps).id : 'mid';
  draw(); drawPegs();
  el.ref.innerHTML = st.plan ? `<path class="ref" d="M${L} ${y(st.plan)}H${R}"/><text class="ref-n" x="${L + 10}" y="${y(st.plan) - 5}">가입한 속도 ${st.plan}</text>` : '';
  el.cliff.innerHTML = '';
  if (d.cliff && d.kind === 'place') {
    const a = st.spots.find((s) => s.name === d.cliff.from), b = st.spots.find((s) => s.name === d.cliff.to);
    if (a && b) el.cliff.innerHTML = `<path class="cliff" d="M${x(a.t)} ${y(a.mbps)}H${x(b.t)}V${y(b.mbps)}Z" opacity="0.6"/>`;
  }
  el.vhead.className = `verdict-head is-${band}`;
  $('v-title').textContent = c.head;
  $('v-body').textContent = (st.sample ? '견본 측정값으로 낸 판정입니다. ' : '') + c.body;
  $('v-steps').innerHTML = c.steps.map((s) => `<div class="steps"><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p>${s.picks ? pickRows(s.picks) : ''}</div>`).join('');
  el.vhead.hidden = el.vrest.hidden = false; el.controls.hidden = true; $('readout').hidden = false; $('planbox').hidden = false;
  el.gobox.hidden = el.intro.hidden = el.notes.hidden = true; el.work.className = 'wrap work is-done';
  el.now.textContent = d.worst ? round(d.worst.mbps) : '0'; el.say.textContent = d.worst ? `가장 느린 곳은 ${d.worst.name}입니다.` : '';
  say('');
  try { localStorage.setItem('wifi-last', JSON.stringify({ at: Date.now(), plan: st.plan, spots: st.spots.map((s) => ({ name: s.name, mbps: Math.round(s.mbps * 10) / 10 })) })); } catch (e) { /* 저장이 막힌 브라우저에서는 건너뛴다 */ }
  window.scrollTo({ top: 0 });
}

function sampleWalk() {
  // 걷지 못하는 자리에서 화면을 보기 위한 견본. 실제로 잰 값이 아니다.
  if (st.on) { st.walker && st.walker.stop(); sound.stop(); }
  const pts = [[0, 398], [2, 412], [4, 405], [7, 300], [10, 236], [13, 228], [16, 90], [18, 24], [20, 11], [23, 11]];
  Object.assign(st, { on: false, t0: 0, end: 24000, samples: pts.map(([t, mbps]) => ({ t, mbps })), ticks: pts.flatMap(([t, mbps]) => [{ t: t + 0.4, mbps }, { t: t + 1.1, mbps }]), spots: [{ name: '공유기 옆', mbps: 412, near: true, t: 2 }, { name: '거실', mbps: 236, t: 10 }, { name: '작은방', mbps: 11, t: 22 }], sample: true, smooth: 11 });
  el.hint.textContent = '';
  showVerdict();
}

el.go.addEventListener('click', begin);
$('again').addEventListener('click', begin);
$('try').addEventListener('click', sampleWalk);
el.rooms.addEventListener('click', (e) => { const b = e.target.closest('.room'); if (b) record(b); });
$('other-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const v = $('other-name').value.trim().slice(0, 12); if (!v) return;
  let b = [...el.rooms.querySelectorAll('.room')].find((r) => r.dataset.name === v);
  if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'room'; b.dataset.name = v; b.textContent = v; el.rooms.appendChild(b); }
  $('other-name').value = ''; record(b);
});
document.addEventListener('pointerdown', () => sound.wake(), { passive: true });
el.mute.addEventListener('click', () => { const m = !sound.isMuted(); sound.setMuted(m); el.mute.setAttribute('aria-pressed', String(m)); el.mute.lastElementChild.textContent = m ? '소리 켜기' : '소리 끄기'; });
el.stop.addEventListener('click', showVerdict);
document.querySelectorAll('input[name="plan"]').forEach((r) => r.addEventListener('change', () => { st.plan = Number(r.value) || null; if (!el.vhead.hidden) showVerdict(); }));
$('save').addEventListener('click', async () => {
  // 고도표를 그림으로 저장한다. 화면에 쓰는 색을 그대로 옮긴다.
  const svg = $('profile').cloneNode(true), css = getComputedStyle(document.documentElement);
  const style = document.createElementNS(NS, 'style');
  style.textContent = [...document.styleSheets].flatMap((s) => { try { return [...s.cssRules]; } catch (e) { return []; } }).filter((r) => /^\.(band|contour|trail|tick|peg|ref|cliff|hint)/.test(r.selectorText || '')).map((r) => r.cssText.replace(/var\((--[a-z0-9-]+)\)/g, (_, v) => css.getPropertyValue(v).trim())).join('');
  svg.insertBefore(style, svg.firstChild); svg.setAttribute('xmlns', NS); svg.setAttribute('width', W * 3); svg.setAttribute('height', 900);
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas'); c.width = W * 3; c.height = 960; const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, 900);
    g.fillStyle = '#15251c'; g.font = '600 26px sans-serif'; g.fillText(`와이파이 탐지기로 잰 우리 집 · 출처 GenRank.com`, 24, 940);
    c.toBlob((blob) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = '우리집-속도-고도표.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); });
  };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
});
if (navigator.connection && navigator.connection.type === 'cellular') $('cell').hidden = false;
// 화면을 내리면 데이터를 쓰지 않게 멈췄다가 돌아오면 잇는다
document.addEventListener('visibilitychange', () => { if (!st.on || st.busy) return; if (document.hidden) { st.walker && st.walker.stop(); sound.stop(); } else { sound.start(onTick); startWalk(); } });
