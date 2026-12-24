// 측정 엔진. Cloudflare가 공개한 속도 측정 지점에서 내려받는 시간을 잰다.
// 브라우저와 Node 22 모두에서 돈다. 화면 코드는 이 파일의 세 함수만 쓴다.

export const DOWN = 'https://speed.cloudflare.com/__down';
const now = () => performance.now();

export class MeasureError extends Error {
  constructor(code, message) { super(message); this.code = code; }
}

// 한 번 내려받아 속도를 잰다. 첫 조각이 온 뒤부터 센다. 연결을 여는 시간은 속도가 아니다.
export async function probe(bytes, { signal, url = DOWN } = {}) {
  const t0 = now();
  let res;
  try {
    res = await fetch(`${url}?bytes=${Math.round(bytes)}&r=${Math.random().toString(36).slice(2)}`, { cache: 'no-store', signal });
  } catch (e) {
    if (e && e.name === 'AbortError') throw e;
    throw new MeasureError('offline', '측정 지점에 닿지 못했습니다');
  }
  if (res.status === 429) throw new MeasureError('busy', '측정 지점이 요청을 잠시 막았습니다');
  if (!res.ok || !res.body) throw new MeasureError('bad', `측정 지점 응답 ${res.status}`);
  const reader = res.body.getReader();
  let got = 0, first = 0, tFirst = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!tFirst) { tFirst = now(); first = value.length; }
    got += value.length;
  }
  const tEnd = now();
  const body = got - first, span = tEnd - tFirst;
  // 조각이 하나뿐이면 전체 시간으로 어림한다. 이때는 실제보다 낮게 나온다.
  const mbps = body > 0 && span > 1 ? (body * 8) / span / 1000 : (got * 8) / Math.max(1, tEnd - t0) / 1000;
  return { mbps, bytes: got, ms: tEnd - t0, rough: !(body > 0 && span > 1) };
}

// 걷는 동안 도는 가벼운 측정. 한 번에 0.25초에서 0.5초쯤 걸리도록 크기를 스스로 맞춘다.
// onSample({ mbps, bytes, total }) 를 부른다. stop() 으로 멈춘다.
export function walk({ onSample, onError, gap = 550, budget = 300e6, url } = {}) {
  const ac = new AbortController();
  let size = 250e3, total = 0, running = true, fails = 0;
  (async () => {
    while (running) {
      const started = now();
      try {
        const r = await probe(size, { signal: ac.signal, url });
        total += r.bytes; fails = 0;
        if (r.rough) { size = Math.min(size * 2, 4e6); continue; } // 한 조각에 다 와 버렸다. 더 큰 파일로 바로 다시 잰다.
        onSample && onSample({ mbps: r.mbps, bytes: r.bytes, total });
        if (r.ms < 220) size = Math.min(size * 2, 4e6);
        else if (r.ms > 800) size = Math.max(size / 2, 64e3);
        if (total >= budget) { running = false; onError && onError(new MeasureError('budget', '데이터를 많이 써서 멈췄습니다')); break; }
      } catch (e) {
        if (e && e.name === 'AbortError') break;
        fails += 1;
        if (fails >= 3) { running = false; onError && onError(e); break; }
      }
      const wait = gap - (now() - started);
      if (wait > 0) await new Promise((ok) => setTimeout(ok, wait));
    }
  })();
  return { stop() { running = false; ac.abort(); }, get total() { return total; } };
}

// 한 자리에서 제대로 재기. 네 줄기를 동시에 받아 처음 0.4초를 버리고 그 뒤 값을 쓴다.
export async function spot({ seconds = 2.6, warm = 0.4, streams = 4, cap = 120e6, onProgress, url = DOWN } = {}) {
  const ac = new AbortController();
  const t0 = now();
  let all = 0, counted = 0, tWarm = 0, lastTick = 0, failed = 0;
  const one = async () => {
    try {
      const res = await fetch(`${url}?bytes=${50e6}&r=${Math.random().toString(36).slice(2)}`, { cache: 'no-store', signal: ac.signal });
      if (!res.ok || !res.body) { failed += 1; return; }
      const reader = res.body.getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        const t = now();
        all += value.length;
        if (t - t0 >= warm * 1000) { if (!tWarm) tWarm = t; else counted += value.length; }
        if (onProgress && tWarm && t - lastTick > 120 && t > tWarm) { lastTick = t; onProgress({ mbps: (counted * 8) / (t - tWarm) / 1000, part: Math.min(1, (t - t0) / (seconds * 1000)) }); }
        if (t - t0 >= seconds * 1000 || all >= cap) { ac.abort(); break; }
      }
    } catch (e) { if (!(e && e.name === 'AbortError')) failed += 1; }
  };
  const timer = setTimeout(() => ac.abort(), seconds * 1000 + 1500);
  await Promise.all(Array.from({ length: streams }, one));
  clearTimeout(timer);
  const tEnd = now();
  if (!tWarm || counted === 0) {
    if (failed >= streams) throw new MeasureError('offline', '측정 지점에 닿지 못했습니다');
    // 아주 느린 연결: 받은 전체로 어림한다
    if (all > 0) return { mbps: (all * 8) / (tEnd - t0) / 1000, bytes: all, rough: true };
    throw new MeasureError('slow', '2초 동안 아무것도 받지 못했습니다');
  }
  return { mbps: (counted * 8) / (tEnd - tWarm) / 1000, bytes: all, rough: false };
}
