// 똑딱 소리. 속도가 빠를수록 촘촘하다. 소리를 꺼도 눈금은 같은 박자로 찍힌다.
let ctx = null, gain = null, timer = null, next = 0, rate = 0.4, muted = false, onTick = null;

function click(at) {
  if (!ctx || muted) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'square'; o.frequency.setValueAtTime(1750, at);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(0.22, at + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, at + 0.022);
  o.connect(g); g.connect(gain); o.start(at); o.stop(at + 0.03);
}

function gapSeconds() {
  // 가이거 계수기처럼 조금씩 어긋나게. 너무 붙거나 너무 벌어지지는 않게 묶는다.
  const mean = 1 / rate;
  return Math.min(mean * 2.2, Math.max(mean * 0.35, -Math.log(1 - Math.random()) * mean));
}

export function start(tick) {
  onTick = tick || null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (AC && !ctx) { try { ctx = new AC(); gain = ctx.createGain(); gain.gain.value = 0.9; gain.connect(ctx.destination); } catch (e) { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  const clock = () => (ctx ? ctx.currentTime : performance.now() / 1000);
  next = clock() + 0.15;
  clearInterval(timer);
  timer = setInterval(() => {
    const t = clock();
    while (next < t + 0.12) {
      click(next);
      const wait = Math.max(0, (next - t) * 1000);
      if (onTick) setTimeout(onTick, wait);
      next += gapSeconds();
    }
  }, 40);
}

export function setRate(r) { rate = Math.max(0.2, r || 0.4); }
export function setMuted(m) { muted = !!m; }
export function isMuted() { return muted; }
export function stop() { clearInterval(timer); timer = null; }
