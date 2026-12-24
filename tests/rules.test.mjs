import test from 'node:test';
import assert from 'node:assert/strict';
import { RULES, guessKind, guessWifi } from '../scripts/lib/model.mjs';

const measure = RULES.find((r) => r.id === 'measure').re;

test('집에서 직접 재 보라는 문장은 센다', () => {
  for (const t of [
    '넓은 집이라면 방마다 신호를 측정해 모자란 곳에 노드를 더하세요.',
    '음영 지역을 실제로 측정하고 필요한 만큼만 추가합니다.',
    '증폭기를 둘 위치에서 각각 와이파이 신호 세기를 확인해 보세요.',
    '신호 품질을 테스트한 뒤 추가 장비를 검토하세요.',
    '거리에 민감하므로 실제 측정값을 기준으로 자리를 잡습니다.',
    '사기 전에 스피드 테스트를 먼저 돌려 보세요.',
  ]) assert.ok(measure.test(t), t);
});

test('리뷰어의 시험, 제조사 조건, 요금제 확인은 세지 않는다', () => {
  for (const t of [
    '한 리뷰는 여러 층 집에서 테스트한 뒤 최고로 꼽았습니다.',
    '거리 테스트에서 더 비싼 제품을 앞섰습니다.',
    '최대 연결 수는 제조사 측정 조건이라 실제와 다를 수 있습니다.',
    '가입한 인터넷 상품의 속도를 확인해야 합니다.',
    '최대 지원 속도를 확인해야 합니다.',
    '구매 전 체크리스트: 집 평수와 인터넷 요금제.',
  ]) assert.ok(!measure.test(t), t);
});

test('이름으로 어림하는 종류와 세대', () => {
  assert.equal(guessKind('TP-Link Deco BE63'), 'mesh');
  assert.equal(guessKind('티피링크 TL-WA850RE'), 'extender');
  assert.equal(guessKind('ipTIME Extender-GIGA2'), 'extender');
  assert.equal(guessKind('ASUS RT-BE96U'), 'router');
  assert.equal(guessWifi('ASUS RT-BE96U'), '7');
  assert.equal(guessWifi('TP-Link Archer AX73'), '6');
  assert.equal(guessWifi('티피링크 Archer C50'), null);
});
