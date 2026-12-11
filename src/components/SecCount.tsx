import type { ModuleKey } from '../content/types';
import { sectionCount } from '../content/registry';

/** 분류 제목 옆 "3 / 10" */
export default function SecCount({ m, sec, done }: { m: ModuleKey; sec: string; done: Record<string, number> }) {
  const [d, n] = sectionCount(m, sec, done);
  return n ? <span className="cnt">{d} / {n}</span> : null;
}
