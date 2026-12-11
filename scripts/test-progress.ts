// 학습 기록 병합 규칙 테스트(요청서 6장). 실행: node scripts/test-progress.ts
import assert from 'node:assert/strict';
import { blank, markItem, merge, normalize, recordAnswer, resetProgress, same, streakOf, openWrong, dayKey } from '../src/lib/progress/model.ts';

let n = 0;
const t = (name: string, fn: () => void) => {
  fn();
  n++;
  console.log('✓', name);
};
const D = (s: string) => new Date(s + 'T12:00:00').getTime();

t('카드 누르면 학습함 + last + 오늘 학습량', () => {
  let p = markItem(blank(), 'unit', '유닛', D('2026-12-10'));
  p = markItem(p, 'unit', '유닛', D('2026-12-10') + 1000);
  assert.equal(Object.keys(p.done).length, 1);
  assert.equal(p.days['2026-12-10'], 1, '같은 카드 두 번은 한 번만 센다');
  assert.equal(p.last?.id, 'unit');
});

t('done·days 합치기, 날짜별 큰 쪽', () => {
  const a = { ...blank(), done: { x: 5, y: 9 }, days: { '2026-12-01': 3, '2026-12-02': 1 } };
  const b = { ...blank(), done: { x: 2, z: 7 }, days: { '2026-12-01': 2, '2026-12-03': 4 } };
  const m = merge(a, b);
  assert.deepEqual(m.done, { x: 2, y: 9, z: 7 });
  assert.deepEqual(m.days, { '2026-12-01': 3, '2026-12-02': 1, '2026-12-03': 4 });
});

t('last 는 더 최근 것, quiz 는 문제 수 많은 쪽', () => {
  const a = { ...blank(), last: { id: 'a', title: 'A', t: 10 }, quiz: { n: 3, ok: 3, streak: 3, best: 3 } };
  const b = { ...blank(), last: { id: 'b', title: 'B', t: 20 }, quiz: { n: 5, ok: 1, streak: 0, best: 1 } };
  const m = merge(a, b);
  assert.equal(m.last?.id, 'b');
  assert.equal(m.quiz.n, 5);
  assert.equal(merge(b, a).last?.id, 'b');
});

t('wrong 은 항목별로 더 최근 것', () => {
  const a = { ...blank(), wrong: { q1: { a: '1', why: '', t: 10 }, q2: { a: '2', why: '', t: 50, fixed: true } } };
  const b = { ...blank(), wrong: { q1: { a: '1', why: '', t: 30, fixed: true }, q2: { a: '2', why: '', t: 20 } } };
  const m = merge(a, b);
  assert.equal(m.wrong.q1.fixed, true);
  assert.equal(m.wrong.q2.fixed, true);
});

t('오답 → 다시 맞히면 오답 노트에서 빠짐', () => {
  let p = recordAnswer(blank(), 'q3', false, '골킥', '이유', D('2026-12-10'));
  assert.equal(openWrong(p).length, 1);
  assert.equal(p.quiz.streak, 0);
  p = recordAnswer(p, 'q3', true, '골킥', '이유', D('2026-12-10') + 1);
  assert.equal(openWrong(p).length, 0);
  assert.deepEqual([p.quiz.n, p.quiz.ok, p.quiz.streak, p.quiz.best], [2, 1, 1, 1]);
  assert.equal(p.days['2026-12-10'], 2);
});

t('병합은 순서와 무관하고 두 번 해도 같다', () => {
  const a = markItem(recordAnswer(blank(), 'q1', false, 'x', '', 100), 'l1', '경기장', 200);
  const b = markItem(blank(), 'l2', '볼', 150);
  assert.ok(same(merge(a, b), merge(b, a)));
  assert.ok(same(merge(merge(a, b), b), merge(a, b)));
});

t('초기화한 기록은 다른 기기의 옛 기록으로 되살아나지 않는다', () => {
  const old = markItem(markItem(blank(), 'x', 'X', D('2026-12-01')), 'y', 'Y', D('2026-12-02'));
  const reset = resetProgress(D('2026-12-05'));
  const m = merge(reset, old);
  assert.equal(Object.keys(m.done).length, 0);
  assert.equal(m.last, null);
  // 초기화 뒤에 다른 기기에서 새로 학습한 것은 남는다
  const later = markItem(old, 'z', 'Z', D('2026-12-06'));
  const m2 = merge(reset, later);
  assert.deepEqual(Object.keys(m2.done), ['z']);
  assert.equal(m2.last?.id, 'z');
});

t('연속 학습일: 오늘 기록이 없으면 어제부터 센다', () => {
  const now = new Date('2026-12-11T09:00:00');
  assert.equal(streakOf({ '2026-12-09': 1, '2026-12-10': 2 }, now), 2);
  assert.equal(streakOf({ '2026-12-09': 1, '2026-12-10': 2, '2026-12-11': 1 }, now), 3);
  assert.equal(streakOf({ '2026-12-08': 1, '2026-12-10': 1 }, now), 1);
  assert.equal(streakOf({}, now), 0);
});

t('저장소에서 읽은 값 정리(잘못된 값 버림)', () => {
  const p = normalize({ done: { a: 1, b: 'x' }, last: { id: '' }, quiz: null, days: { bad: 3, '2026-12-01': 2 }, extra: 1 });
  assert.deepEqual(p.done, { a: 1 });
  assert.equal(p.last, null);
  assert.deepEqual(p.days, { '2026-12-01': 2 });
  assert.equal(dayKey(new Date('2026-01-05T00:00:00')), '2026-01-05');
});

console.log(`\n${n}개 통과`);
