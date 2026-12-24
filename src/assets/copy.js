// 판정 문구. 제목은 빌드할 때 글꼴에 넣을 글자를 뽑는 데에도 쓴다.
import { PLANS, round } from './diagnose.js';

export const HEADS = {
  place: '범인은 공유기가 아니라 자리입니다',
  source: '공유기 옆에서부터 느립니다',
  cap100: '100메가에 묶여 있습니다',
  fine: '사지 않아도 됩니다',
  'need-more': '두 곳을 재야 판정이 나옵니다',
};
const planName = (mbps) => (PLANS.find((p) => p.mbps === mbps) || {}).name || '';
const won = (n) => n.toLocaleString('ko-KR');

// steps 의 picks 는 화면이 AI 추천을 거를 때 쓰는 열쇠다
export function verdictCopy(d, total) {
  const n = d.near && round(d.near.mbps), w = d.worst && round(d.worst.mbps);
  const cap = d.maybeCap ? ' 공유기 옆 값이 90메가대입니다. 500메가 이상 상품을 쓰고 있다면 랜선이나 포트가 100메가 규격에 묶인 것일 수 있습니다.' : '';
  if (d.kind === 'place') return {
    head: HEADS.place,
    body: `${d.near.name}에서는 ${n}메가가 나오는데 ${d.worst.name}에서는 ${w}메가로 떨어집니다. 오는 길에 ${Math.min(99, Math.round((1 - d.ratio) * 100))}퍼센트를 잃었습니다.${d.cliff ? ` 가장 가파른 곳은 ${d.cliff.from}에서 ${d.cliff.to} 사이입니다.` : ''}${cap}`,
    steps: [
      { title: '먼저 돈 안 드는 일', text: '공유기를 집 가운데 쪽 높은 곳으로 옮기고 다시 재 보세요. 벽 하나를 덜 지나면 값이 달라집니다.' },
      { title: '그래도 느리면 살 것은 메시나 증폭기입니다', text: '공유기 한 대를 더 좋은 것으로 바꿔도 벽은 그대로입니다. AI가 넓은 집 질문과 증폭기 질문에 부른 것만 남겼습니다.', picks: ['mesh', 'extender'] },
    ],
  };
  if (d.kind === 'source') return {
    head: HEADS.source,
    body: `${d.near.name}에서 ${n}메가입니다.${d.halfOfPlan ? ` 가입한 ${planName(d.plan)}의 절반에 못 미칩니다.` : ''} 먼 방 탓이 아니라 들어오는 선이나 공유기 자체를 봐야 합니다.${cap}`,
    steps: [
      { title: '먼저 랜선으로 한 번 재 보세요', text: '노트북을 공유기에 랜선으로 꽂고 통신사 속도 측정 페이지에서 잽니다. 통신사가 속도를 보장하는 기준이 이 유선 값입니다. 유선도 가입 속도의 절반에 못 미치면 통신사에 점검을 요청할 일입니다.' },
      { title: '유선은 멀쩡한데 무선만 느리면 공유기를 바꿀 때입니다', text: 'AI가 공유기 질문에 부른 것입니다. 쓰는 폰이 지원하는 와이파이 세대보다 높은 공유기를 사도 그 폰에서는 빨라지지 않습니다.', picks: ['router', 'budget'] },
    ],
  };
  if (d.kind === 'cap100') return {
    head: HEADS.cap100,
    body: `${planName(d.plan)} 상품인데 ${d.near.name}에서 ${n}메가에 멈춥니다. 랜선이 네 가닥짜리이거나 공유기나 벽 단자의 포트가 100메가 규격일 때 나오는 값입니다.`,
    steps: [
      { title: '랜선과 포트부터 보세요', text: '벽에서 공유기로 가는 랜선에 CAT.5e나 CAT.6이라고 적혀 있는지, 공유기의 인터넷 포트가 기가비트인지 확인합니다. 랜선 하나 값으로 끝날 수 있습니다.' },
      { title: 'AI가 권한 제품으로는 풀리지 않습니다', text: total ? `AI가 공유기 질문에 부른 제품 ${total}개 가운데 이 문제를 고치는 것은 없습니다. 선을 바꾼 뒤 다시 재 보세요.` : '새 공유기를 사도 이 문제는 그대로입니다. 선을 바꾼 뒤 다시 재 보세요.' },
    ],
  };
  if (d.kind === 'fine') return {
    head: HEADS.fine,
    body: `가장 느린 ${d.worst.name}도 ${w}메가입니다. 4K 영상 한 편이 넉넉히 되는 값입니다.`,
    steps: [
      d.lower
        ? { title: '요금제는 내려도 됩니다', text: `${planName(d.plan)}에서 ${d.lower.name}로 내려도 ${d.worst.name}은 ${round(d.after)}메가 그대로입니다. 그 방은 이미 무선에서 묶여 있기 때문입니다. 3년 약정 기준으로 ${won(d.saving)}원이 남습니다. 공유기 옆에서 큰 파일을 자주 받는다면 그대로 두세요.` }
        : { title: '요금제도 볼 수 있습니다', text: d.plan ? '지금 요금제에서 더 내리면 가장 느린 방이 영상이 편한 선 아래로 내려갑니다. 그대로 두세요.' : '위에서 가입한 속도를 고르면 요금제를 내려도 되는지 알려 드립니다.' },
      { title: '그래도 끊긴다면', text: '영상이 끊기는 시간대에 다시 재 보세요. 저녁에만 느리다면 자리가 아니라 회선이 붐비는 것입니다.' },
    ],
  };
  return { head: HEADS['need-more'], body: '공유기 옆 한 곳과 느린 방 한 곳을 기록해 주세요.', steps: [] };
}

export const ERRORS = {
  offline: '측정 지점에 닿지 못했습니다. 와이파이가 켜져 있는지 보고 다시 눌러 주세요.',
  busy: '측정 지점이 요청을 잠시 막았습니다. 30초쯤 뒤에 다시 눌러 주세요.',
  bad: '측정 지점이 이상한 답을 보냈습니다. 잠시 뒤에 다시 눌러 주세요.',
  slow: '2초 동안 아무것도 받지 못했습니다. 이 자리는 물 아래로 기록합니다.',
  budget: '데이터를 300MB 써서 걷는 측정을 멈췄습니다. 판정을 보거나 처음부터 다시 재세요.',
};
