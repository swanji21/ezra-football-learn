import { firebaseReady } from './env';
import { attachFirebase, setAccount } from './progress/store';

/** Firebase 모듈은 필요할 때 한 번만 불러온다 */
let loading: Promise<typeof import('./firebase')> | null = null;
const load = () => {
  if (!firebaseReady) return Promise.reject(new Error('로그인 설정이 없습니다(.env.local).'));
  return (loading ??= import('./firebase'));
};

/** 앱 시작 시 한 번: Firebase 를 불러와 로그인 상태를 학습 기록 저장소에 연결 */
export function startAuth() {
  if (!firebaseReady) return;
  load()
    .then((fb) => {
      attachFirebase(fb);
      fb.getRedirectResult(fb.auth).catch(() => {});
      fb.onAuthStateChanged(fb.auth, (u) => setAccount(u ? { uid: u.uid, email: u.email, name: u.displayName } : null));
    })
    .catch((e) => console.warn('[로그인] Firebase를 불러오지 못했습니다', e));
}

export async function signInGoogle() {
  const fb = await load();
  try {
    await fb.signInWithPopup(fb.auth, fb.google);
  } catch (e) {
    const code = (e as { code?: string }).code;
    // 팝업을 막는 환경(홈 화면 앱 등)에서는 페이지 이동 방식으로
    if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') return fb.signInWithRedirect(fb.auth, fb.google);
    throw e;
  }
}
export async function signInEmail(email: string, pw: string) {
  const fb = await load();
  return fb.signInWithEmailAndPassword(fb.auth, email, pw);
}
export async function signUpEmail(email: string, pw: string, name: string) {
  const fb = await load();
  const c = await fb.createUserWithEmailAndPassword(fb.auth, email, pw);
  if (name) await fb.updateProfile(c.user, { displayName: name });
  return c;
}
export async function resetPassword(email: string) {
  const fb = await load();
  return fb.sendPasswordResetEmail(fb.auth, email);
}
export async function signOut() {
  if (!firebaseReady) return;
  const fb = await load();
  return fb.signOut(fb.auth);
}

/** Firebase 오류 코드 → 안내 문구 */
export function authMessage(e: unknown): string {
  const code = (e as { code?: string })?.code ?? '';
  const M: Record<string, string> = {
    'auth/invalid-email': '이메일 주소 형식을 확인해 주세요.',
    'auth/missing-password': '비밀번호를 입력해 주세요.',
    'auth/invalid-credential': '이메일 또는 비밀번호가 맞지 않습니다.',
    'auth/wrong-password': '이메일 또는 비밀번호가 맞지 않습니다.',
    'auth/user-not-found': '가입되지 않은 이메일입니다.',
    'auth/email-already-in-use': '이미 가입된 이메일입니다. 로그인해 주세요.',
    'auth/weak-password': '비밀번호는 6자 이상으로 정해 주세요.',
    'auth/too-many-requests': '시도가 너무 많습니다. 잠시 뒤 다시 해 주세요.',
    'auth/network-request-failed': '인터넷 연결을 확인해 주세요.',
    'auth/popup-closed-by-user': '로그인 창이 닫혔습니다.',
    'auth/cancelled-popup-request': '로그인 창이 닫혔습니다.',
    'auth/operation-not-allowed': '이 로그인 방식이 아직 켜져 있지 않습니다(Firebase 콘솔 설정 필요).',
    'auth/unauthorized-domain': '이 주소에서는 로그인할 수 없습니다(Firebase 승인 도메인 추가 필요).',
  };
  return M[code] ?? (e instanceof Error ? e.message : '로그인하지 못했습니다.');
}
