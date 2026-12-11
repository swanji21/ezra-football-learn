// 학습 기록 저장소(앱 전체에 하나).
// - 로그인 전: localStorage('ezra-learn:guest:{module}')에만 저장
// - 로그인: 기기 기록 + 계정 캐시 + Firestore 문서를 merge() 로 합치고, 기기(guest) 기록은 계정으로 넘긴다
// - 로그인 중: 바뀔 때마다 localStorage(계정별 캐시)에 바로 저장, Firestore 에는 1.5초 디바운스 후
//   문서마다 한 번에 하나씩 순서대로 쓴다. Firestore 오프라인 지속성이 끊긴 동안의 쓰기를 모아 두었다가 올린다.
// - 다른 기기의 변경은 onSnapshot 으로 받아 합친다.
import type { Unsubscribe } from 'firebase/firestore';
import type { ModuleKey } from '../../content/types';
import { blank, markItem, merge, normalize, recordAnswer, resetProgress, same, type Progress } from './model';

export const MODULE_KEYS: ModuleKey[] = ['fifa', 'laws', 'eight'];
const WRITE_DELAY = 1500;

export interface Account {
  uid: string;
  email: string | null;
  name: string | null;
}
export type SyncState = 'local' | 'loading' | 'synced' | 'saving' | 'offline' | 'denied' | 'error';

interface Snapshot {
  progress: Record<ModuleKey, Progress>;
  account: Account | null;
  /** 계정 기록을 처음 받아 왔는지 */
  loaded: boolean;
  sync: SyncState;
}

const lsKey = (who: string, m: ModuleKey) => `ezra-learn:${who}:${m}`;
function readLocal(who: string, m: ModuleKey): Progress {
  try {
    const raw = localStorage.getItem(lsKey(who, m));
    return raw ? normalize(JSON.parse(raw)) : blank();
  } catch {
    return blank();
  }
}
function writeLocal(who: string, m: ModuleKey, p: Progress) {
  try {
    localStorage.setItem(lsKey(who, m), JSON.stringify(p));
  } catch {
    /* 저장 불가(사생활 보호 모드 등) */
  }
}

let snap: Snapshot = {
  progress: { fifa: readLocal('guest', 'fifa'), laws: readLocal('guest', 'laws'), eight: readLocal('guest', 'eight') },
  account: null,
  loaded: false,
  sync: 'local',
};
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((f) => f());
const set = (patch: Partial<Snapshot>) => {
  snap = { ...snap, ...patch };
  emit();
};

export const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => listeners.delete(f);
};
export const getSnapshot = () => snap;

const who = () => snap.account?.uid ?? 'guest';

/* ---------- Firestore 쓰기: 디바운스 + 문서별 순서 보장 ---------- */
const timers: Partial<Record<ModuleKey, ReturnType<typeof setTimeout>>> = {};
const chains: Record<ModuleKey, Promise<unknown>> = { fifa: Promise.resolve(), laws: Promise.resolve(), eight: Promise.resolve() };
const inflight = { n: 0 };
let unsubs: Unsubscribe[] = [];

/** Firebase 모듈(늦게 불러옴). auth.ts 가 불러온 뒤 attachFirebase 로 넘긴다 */
type Fb = typeof import('../firebase');
let fb: Fb | null = null;
export const attachFirebase = (m: Fb) => {
  fb = m;
};
let lastWritten: Partial<Record<ModuleKey, Progress>> = {};

const docRef = (uid: string, m: ModuleKey) => fb!.doc(fb!.db, 'users', uid, 'progress', m);

function scheduleWrite(m: ModuleKey, now = false) {
  if (!fb || !snap.account) return;
  clearTimeout(timers[m]);
  if (now) return enqueue(m);
  timers[m] = setTimeout(() => enqueue(m), WRITE_DELAY);
  if (snap.sync === 'synced') set({ sync: 'saving' });
}

function enqueue(m: ModuleKey) {
  const acc = snap.account;
  if (!fb || !acc) return;
  delete timers[m];
  const uid = acc.uid;
  chains[m] = chains[m].then(async () => {
    if (snap.account?.uid !== uid) return; // 그 사이 로그아웃·계정 전환
    const p = snap.progress[m];
    if (lastWritten[m] && same(lastWritten[m]!, p)) return;
    inflight.n++;
    try {
      // 오프라인이면 setDoc 은 서버 확인까지 끝나지 않지만, 쓰기는 이미 로컬 대기열에 들어가 순서대로 올라간다.
      // 다음 쓰기가 막히지 않도록 일정 시간만 기다린다.
      await Promise.race([
        fb!.setDoc(docRef(uid, m), { ...p, updatedAt: fb!.serverTimestamp() }).then(() => (lastWritten[m] = p)),
        new Promise((r) => setTimeout(r, 4000)),
      ]);
    } catch (e) {
      fail(e);
    } finally {
      inflight.n--;
      refreshSync();
    }
  });
}

function refreshSync() {
  if (!snap.account) return set({ sync: 'local' });
  if (snap.sync === 'denied' || snap.sync === 'error') return;
  if (!navigator.onLine) return set({ sync: 'offline' });
  const busy = inflight.n > 0 || Object.keys(timers).length > 0;
  set({ sync: !snap.loaded ? 'loading' : busy ? 'saving' : 'synced' });
}

function fail(e: unknown) {
  const code = (e as { code?: string })?.code;
  console.warn('[학습 기록] 계정 저장 실패', code ?? e);
  set({ sync: code === 'permission-denied' ? 'denied' : 'error' });
}

/* ---------- 기록 바꾸기 ---------- */
function update(m: ModuleKey, fn: (p: Progress) => Progress) {
  const p = fn(snap.progress[m]);
  set({ progress: { ...snap.progress, [m]: p } });
  writeLocal(who(), m, p);
  scheduleWrite(m);
}

export const markLearned = (m: ModuleKey, id: string, title: string) => update(m, (p) => markItem(p, id, title));
export const answerQuiz = (m: ModuleKey, qid: string, ok: boolean, answer: string, why: string) =>
  update(m, (p) => recordAnswer(p, qid, ok, answer, why));
export const resetModule = (m: ModuleKey) => update(m, () => resetProgress());

/* ---------- 로그인·로그아웃 ---------- */
export function setAccount(acc: Account | null) {
  if ((acc?.uid ?? null) === (snap.account?.uid ?? null)) return;
  unsubs.forEach((u) => u());
  unsubs = [];
  lastWritten = {};
  MODULE_KEYS.forEach((m) => clearTimeout(timers[m]));
  for (const m of MODULE_KEYS) delete timers[m];

  if (!acc) {
    // 로그아웃: 이 기기의 비로그인 기록으로 돌아간다(계정 기록은 계정 캐시에 남는다)
    set({ account: null, loaded: false, sync: 'local', progress: { fifa: readLocal('guest', 'fifa'), laws: readLocal('guest', 'laws'), eight: readLocal('guest', 'eight') } });
    return;
  }

  // 로그인: 계정 캐시 + 기기(guest) 기록을 합치고, 기기 기록은 계정으로 넘긴다
  const progress = {} as Record<ModuleKey, Progress>;
  for (const m of MODULE_KEYS) {
    const guest = snap.account ? readLocal('guest', m) : snap.progress[m];
    progress[m] = merge(readLocal(acc.uid, m), guest);
    writeLocal(acc.uid, m, progress[m]);
    try {
      localStorage.removeItem(lsKey('guest', m));
    } catch {
      /* */
    }
  }
  set({ account: acc, progress, loaded: false, sync: fb ? 'loading' : 'local' });
  if (!fb) return;

  const got = new Set<ModuleKey>();
  for (const m of MODULE_KEYS) {
    const u = fb.onSnapshot(
      docRef(acc.uid, m),
      { includeMetadataChanges: false },
      (s) => {
        if (snap.account?.uid !== acc.uid) return;
        const remote = s.exists() ? normalize(s.data()) : null;
        const cur = snap.progress[m];
        const merged = remote ? merge(cur, remote) : cur;
        if (!same(merged, cur)) {
          set({ progress: { ...snap.progress, [m]: merged } });
          writeLocal(acc.uid, m, merged);
        }
        if (remote && !s.metadata.hasPendingWrites) lastWritten[m] = remote;
        // 계정 문서가 없거나 이 기기 기록이 더 많으면 올린다
        if (!remote ? merged.t > 0 || Object.keys(merged.done).length > 0 : !same(merged, remote)) scheduleWrite(m, !got.has(m));
        got.add(m);
        if (got.size === MODULE_KEYS.length && !snap.loaded) set({ loaded: true });
        if (snap.sync !== 'denied' && snap.sync !== 'error') refreshSync();
      },
      (e) => {
        fail(e);
        got.add(m);
        if (got.size === MODULE_KEYS.length) set({ loaded: true });
      },
    );
    unsubs.push(u);
  }
}

/* ---------- 앱을 닫을 때·온라인 상태 ---------- */
if (typeof window !== 'undefined') {
  const flush = () => {
    for (const m of Object.keys(timers) as ModuleKey[]) enqueue(m);
  };
  window.addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && flush());
  window.addEventListener('online', () => {
    if (snap.sync === 'offline') refreshSync();
  });
  window.addEventListener('offline', () => snap.account && set({ sync: 'offline' }));
}

/** 다른 탭에서 비로그인 기록이 바뀌면 따라간다 */
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (!e.key?.startsWith(`ezra-learn:${who()}:`)) return;
    const m = e.key.split(':')[2] as ModuleKey;
    if (!MODULE_KEYS.includes(m)) return;
    const merged = merge(snap.progress[m], readLocal(who(), m));
    if (!same(merged, snap.progress[m])) set({ progress: { ...snap.progress, [m]: merged } });
  });
}
