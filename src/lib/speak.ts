// 영어 이름 발음 듣기: 기기에 들어 있는 음성(Web Speech API)을 쓴다. 비용이 없고 음성 파일도 내려받지 않는다.
import { useSyncExternalStore } from 'react';

export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

/** 화면 표기 → 읽을 말. 읽을 영어 이름이 아니면(조항 번호만 있는 출처 표기 등) 빈 문자열 */
export function speakable(en: string): string {
  const s = en.trim();
  if (!/[A-Za-z]{2}/.test(s) || /^(IFAB )?Law \d/.test(s)) return '';
  return s
    .replace(/[가-힣]+/g, ' ')
    .replace(/\(s\)/g, 's') // action(s) → actions
    .replace(/\s*\((?=[^)]*[A-Z]{2}|xG\))[^)]*\)/g, '') // (GLT)·(xG) 같은 약자는 앞의 말과 같으므로 뺀다
    .replace(/(\d)_(\d)/g, '$1 $2') // unit 1_2 → unit 1 2
    .replace(/\bSD\b/g, 'standard deviation')
    .replace(/\bin\/out\b/g, 'in or out')
    .replace(/\s*[·/–—()]\s*/g, ', ') // 나열은 쉬어 읽기
    .replace(/(,\s*)+/g, ', ')
    .replace(/^[,\s]+|[,\s]+$/g, '')
    .replace(/\s+/g, ' ');
}

// 맥에는 장난스러운 영어 음성(Albert, Bells 등)도 섞여 있어, 자연스러운 음성을 이름으로 먼저 고른다
const GOOD = [/^Ava/, /^Samantha/, /^Allison/, /^Google US English/, /Aria|Jenny/, /^Daniel/, /^Google UK English Female/];
const isEn = (v: SpeechSynthesisVoice) => /^en([-_]|$)/i.test(v.lang);

function pickVoice(): SpeechSynthesisVoice | undefined {
  const en = speechSynthesis.getVoices().filter(isEn);
  // 오프라인이면 기기에 설치된 음성만
  const usable = navigator.onLine ? en : en.filter((v) => v.localService);
  for (const g of GOOD) {
    const v = usable.find((x) => g.test(x.name));
    if (v) return v;
  }
  return usable.find((v) => v.default); // 없으면 언어만 지정하고 기기에 맡긴다
}

let now = ''; // 지금 읽고 있는 이름
let failed = '';
let current: SpeechSynthesisUtterance | null = null; // 참조를 잡아 두지 않으면 일부 브라우저에서 끝 알림이 오지 않는다
const subs = new Set<() => void>();
const set = (n: string, f = '') => {
  now = n;
  failed = f;
  subs.forEach((s) => s());
};

if (canSpeak) speechSynthesis.getVoices(); // 음성 목록을 미리 불러오게 한다

/** 읽기. 같은 이름을 읽는 중에 다시 누르면 멈춘다 */
export function toggleSpeak(en: string) {
  if (!canSpeak) return;
  const stop = now === en;
  current = null;
  speechSynthesis.cancel();
  if (stop) return set('');
  const u = new SpeechSynthesisUtterance(speakable(en));
  const v = pickVoice();
  if (v) u.voice = v;
  u.lang = v?.lang ?? 'en-US';
  u.rate = 0.9; // 배우기 좋게 조금 천천히
  u.onend = () => current === u && set('');
  u.onerror = () => current === u && set('', en);
  current = u;
  set(en);
  speechSynthesis.speak(u);
}

const subscribe = (f: () => void) => {
  subs.add(f);
  return () => void subs.delete(f);
};
export const useSpeaking = (en: string) =>
  useSyncExternalStore(subscribe, () => (now === en ? 'on' : failed === en ? 'fail' : 'off'));
