// 판정 규칙. 브라우저와 Node 시험이 이 파일 하나를 같이 쓴다.
// 속도 단위는 모두 Mbps다.

// 통신 3사 인터넷 단독 3년 약정 월 요금. 출처는 README의 자료 표.
export const PLANS = [
  { mbps: 100, name: '100메가', won: 22000 },
  { mbps: 500, name: '500메가', won: 33000 },
  { mbps: 1000, name: '1기가', won: 38500 },
];

// 고도 색띠. 아래에서 위로. 5와 25는 유튜브가 밝힌 1080p와 4K 권장 속도 5, 20에 여유를 둔 값이다.
export const BANDS = [
  { id: 'water', from: 0, to: 5, name: '물 아래', say: '영상이 자주 끊깁니다' },
  { id: 'low', from: 5, to: 25, name: '낮은 들', say: '영상 한 편은 봅니다' },
  { id: 'mid', from: 25, to: 100, name: '중턱', say: '4K 한 편과 여럿이 함께 씁니다' },
  { id: 'high', from: 100, to: 500, name: '능선', say: '큰 파일도 금방 받습니다' },
  { id: 'peak', from: 500, to: Infinity, name: '봉우리', say: '기가급입니다' },
];

export const NEED = 25; // 이 값 아래면 느린 방으로 본다
export const AXIS = { min: 1, max: 1200 }; // 눈금은 로그 축

export function bandOf(mbps) {
  return BANDS.find((b) => mbps >= b.from && mbps < b.to) || BANDS[0];
}

// 로그 축에서 0과 1 사이 자리. 화면의 모든 속도 숫자가 이 함수 하나로 놓인다.
export function axisPos(mbps) {
  const v = Math.min(AXIS.max, Math.max(AXIS.min, mbps || AXIS.min));
  return Math.log(v / AXIS.min) / Math.log(AXIS.max / AXIS.min);
}

export function round(mbps) {
  if (!isFinite(mbps)) return 0;
  return mbps >= 100 ? Math.round(mbps / 5) * 5 : mbps >= 10 ? Math.round(mbps) : Math.round(mbps * 10) / 10;
}

// 요금제를 lower로 내렸을 때 그 방에 닿을 값. 방이 무선에서 이미 묶여 있으면 요금제를 내려도 그대로다.
export function projected(mbps, lowerPlanMbps) {
  return Math.min(mbps, lowerPlanMbps * 0.95);
}

// spots: [{ name, mbps, near }] 기록한 순서 그대로. plan: 100 | 500 | 1000 | null
export function diagnose(spots, plan) {
  const list = (spots || []).filter((s) => s && isFinite(s.mbps) && s.mbps > 0);
  if (list.length < 2) return { kind: 'need-more', count: list.length };

  const near = list.find((s) => s.near) || list.reduce((a, b) => (b.mbps > a.mbps ? b : a));
  const others = list.filter((s) => s !== near);
  const worst = others.reduce((a, b) => (b.mbps < a.mbps ? b : a));
  const ratio = worst.mbps / near.mbps;

  // 가장 가파른 구간: 기록 순서에서 가장 많이 떨어진 곳
  let cliff = null;
  for (let i = 1; i < list.length; i++) {
    const lost = 1 - list[i].mbps / list[i - 1].mbps;
    if (lost > 0 && (!cliff || lost > cliff.lost)) cliff = { from: list[i - 1].name, to: list[i].name, lost };
  }

  const out = { near, worst, ratio, cliff, plan: plan || null, count: list.length };

  // 100메가 묶임: 랜선 네 가닥이나 100메가 포트에 걸리면 공유기 옆에서 90메가대에 멈춘다
  const capped = near.mbps >= 80 && near.mbps <= 100;
  if (capped && plan && plan >= 500) return { ...out, kind: 'cap100', fix: [] };

  if (worst.mbps >= NEED) {
    // 가장 느린 방도 넉넉하다. 내릴 수 있는 요금제를 찾는다.
    let lower = null;
    if (plan) {
      for (const p of PLANS) {
        if (p.mbps < plan && projected(worst.mbps, p.mbps) >= NEED) { lower = p; break; }
      }
    }
    const now = PLANS.find((p) => p.mbps === plan);
    const saving = lower && now ? (now.won - lower.won) * 36 : 0;
    return { ...out, kind: 'fine', fix: [], lower, saving, after: lower ? projected(worst.mbps, lower.mbps) : null };
  }

  // 여기부터는 느린 방이 있다
  if (near.mbps >= NEED * 2 && ratio < 0.35) {
    return { ...out, kind: 'place', fix: ['mesh', 'extender'], maybeCap: capped && !plan };
  }
  return { ...out, kind: 'source', fix: ['router'], maybeCap: capped && !plan, halfOfPlan: plan ? near.mbps < plan * 0.5 : null };
}

// 판정마다 봐야 할 GenRank.com 질문. fix 값과 짝을 이룬다.
export const QUESTION_FOR = {
  mesh: 'mesh-wi-fi-systems-large-homes-ko',
  extender: 'electronics-networking-best-general',
  router: 'wi-fi-routers-overall-ko',
  budget: 'budget-friendly-wi-fi-routers-ko',
};

// 똑딱 소리의 빠르기. 1메가에 초당 1.5번, 1000메가에 약 14번.
export function clickRate(mbps) {
  if (!(mbps > 0)) return 0.4;
  return Math.min(16, Math.max(0.4, 1.5 * Math.pow(mbps, 0.32)));
}
