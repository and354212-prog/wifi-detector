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

// 박자는 화면 시계로 센다. 소리 장치가 잠들어 있어도 눈금은 같은 박자로 찍혀야 하기 때문이다.
// 소리는 장치가 깨어 있을 때만, 같은 순간에 맞춰 얹는다.
const perf = () => performance.now() / 1000;
const awake = () => !!ctx && ctx.state === 'running';

export function wake() {
  // 누르는 순간마다 불러 잠든 소리 장치를 깨운다. 아이폰은 손이 닿은 순간에만 깨울 수 있다.
  if (ctx && ctx.state !== 'running' && ctx.state !== 'closed') ctx.resume().catch(() => {});
}

export function start(tick) {
  onTick = tick || null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (AC && !ctx) { try { ctx = new AC(); gain = ctx.createGain(); gain.gain.value = 0.9; gain.connect(ctx.destination); } catch (e) { ctx = null; } }
  wake();
  next = perf() + 0.15;
  clearInterval(timer);
  timer = setInterval(() => {
    const t = perf();
    if (next < t - 0.5) next = t; // 화면이 쉬다 돌아왔을 때 밀린 박자를 한꺼번에 쏟지 않는다
    while (next < t + 0.12) {
      const wait = Math.max(0, next - t);
      if (awake()) click(ctx.currentTime + wait);
      if (onTick) setTimeout(onTick, wait * 1000);
      next += gapSeconds();
    }
  }, 40);
}

export function setRate(r) { rate = Math.max(0.2, r || 0.4); }
export function setMuted(m) { muted = !!m; }
export function isMuted() { return muted; }
export function stop() { clearInterval(timer); timer = null; }
