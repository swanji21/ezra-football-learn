import {
  createUserWithEmailAndPassword,
  getRedirectResult,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut as fbSignOut,
  updateProfile,
} from 'firebase/auth';
import { auth, google } from './firebase';
import { setAccount } from './progress/store';

/** 앱 시작 시 한 번: 로그인 상태를 학습 기록 저장소에 연결 */
export function startAuth() {
  if (!auth) return;
  getRedirectResult(auth).catch(() => {});
  onAuthStateChanged(auth, (u) => setAccount(u ? { uid: u.uid, email: u.email, name: u.displayName } : null));
}

const need = () => {
  if (!auth) throw new Error('로그인 설정이 없습니다(.env.local).');
  return auth;
};

export async function signInGoogle() {
  const a = need();
  try {
    await signInWithPopup(a, google!);
  } catch (e) {
    const code = (e as { code?: string }).code;
    // 팝업을 막는 환경(홈 화면 앱 등)에서는 페이지 이동 방식으로
    if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') return signInWithRedirect(a, google!);
    throw e;
  }
}
export const signInEmail = (email: string, pw: string) => signInWithEmailAndPassword(need(), email, pw);
export async function signUpEmail(email: string, pw: string, name: string) {
  const c = await createUserWithEmailAndPassword(need(), email, pw);
  if (name) await updateProfile(c.user, { displayName: name });
  return c;
}
export const resetPassword = (email: string) => sendPasswordResetEmail(need(), email);
export const signOut = () => (auth ? fbSignOut(auth) : Promise.resolve());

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
