import type { ModuleKey } from '../../content/types';
import { MODULE_KEYS } from './store';
import type { Last, Progress } from './model';

/** 세 모듈 날짜별 학습량 합계 */
export function allDays(progress: Record<ModuleKey, Progress>): Record<string, number> {
  const d: Record<string, number> = {};
  for (const m of MODULE_KEYS) for (const [k, v] of Object.entries(progress[m].days)) d[k] = (d[k] ?? 0) + v;
  return d;
}

/** 가장 최근에 학습한 모듈과 이어보기 지점 */
export function latest(progress: Record<ModuleKey, Progress>): { m: ModuleKey; last: Last } | null {
  let best: { m: ModuleKey; last: Last } | null = null;
  for (const m of MODULE_KEYS) {
    const l = progress[m].last;
    if (l && (!best || l.t > best.last.t)) best = { m, last: l };
  }
  return best;
}
