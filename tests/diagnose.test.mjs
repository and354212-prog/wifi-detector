import test from 'node:test';
import assert from 'node:assert/strict';
import { diagnose, bandOf, axisPos, clickRate, projected, round } from '../src/assets/diagnose.js';

const s = (name, mbps, near) => ({ name, mbps, near: !!near });

test('두 곳을 재기 전에는 판정하지 않는다', () => {
  assert.equal(diagnose([s('공유기 옆', 300, true)], 500).kind, 'need-more');
});
test('기가 요금제인데 공유기 옆이 90메가대면 100메가 묶임', () => {
  const d = diagnose([s('공유기 옆', 94, true), s('작은방', 31)], 1000);
  assert.equal(d.kind, 'cap100'); assert.deepEqual(d.fix, []);
});
test('100메가 요금제의 94는 묶임이 아니다', () => {
  assert.equal(diagnose([s('공유기 옆', 94, true), s('작은방', 40)], 100).kind, 'fine');
});
test('공유기 옆은 빠르고 먼 방만 느리면 자리 문제', () => {
  const d = diagnose([s('공유기 옆', 412, true), s('거실', 240), s('작은방', 12)], 500);
  assert.equal(d.kind, 'place'); assert.deepEqual(d.fix, ['mesh', 'extender']);
  assert.equal(d.cliff.from, '거실'); assert.equal(d.cliff.to, '작은방'); assert.ok(d.cliff.lost > 0.9);
});
test('공유기 옆에서도 느리면 공유기나 회선', () => {
  const d = diagnose([s('공유기 옆', 38, true), s('작은방', 9)], 500);
  assert.equal(d.kind, 'source'); assert.equal(d.halfOfPlan, true); assert.deepEqual(d.fix, ['router']);
});
test('100메가 요금제여도 먼 방만 느리면 자리 문제', () => {
  assert.equal(diagnose([s('공유기 옆', 92, true), s('작은방', 20)], 100).kind, 'place');
});
test('가장 느린 방도 넉넉하면 사지 않아도 되고 내릴 요금제를 찾는다', () => {
  const d = diagnose([s('공유기 옆', 640, true), s('작은방', 38)], 1000);
  assert.equal(d.kind, 'fine'); assert.equal(d.lower.mbps, 100); assert.equal(d.saving, (38500 - 22000) * 36); assert.equal(d.after, 38);
});
test('요금제를 모르면 내릴 요금제를 말하지 않는다', () => {
  const d = diagnose([s('공유기 옆', 300, true), s('작은방', 60)], null);
  assert.equal(d.kind, 'fine'); assert.equal(d.lower, null);
});
test('공유기 옆 표시가 없으면 가장 빠른 곳을 기준으로 삼는다', () => {
  assert.equal(diagnose([s('작은방', 8), s('거실', 300)], null).near.name, '거실');
});
test('눈금과 띠', () => {
  assert.equal(bandOf(3).id, 'water'); assert.equal(bandOf(25).id, 'mid'); assert.equal(bandOf(900).id, 'peak');
  assert.ok(axisPos(1) === 0 && axisPos(5000) === 1 && axisPos(100) > axisPos(10));
  assert.ok(clickRate(1000) > clickRate(100) && clickRate(100) > clickRate(5) && clickRate(0) === 0.4);
  assert.equal(projected(38, 100), 38); assert.equal(projected(400, 100), 95); assert.equal(round(412.4), 410);
});
