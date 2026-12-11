import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authMessage, resetPassword, signInEmail, signInGoogle, signOut, signUpEmail } from '../lib/auth';
import { firebaseReady } from '../lib/firebase';
import { useLearn } from '../lib/progress/useProgress';

type Mode = 'in' | 'up' | 'reset';

export default function Login() {
  const { account } = useLearn();
  const nav = useNavigate();
  const [mode, setMode] = useState<Mode>('in');
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [name, setName] = useState('');
  const [msg, setMsg] = useState<{ ok?: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const run = async (fn: () => Promise<unknown>, done?: string) => {
    setBusy(true);
    setMsg(null);
    try {
      await fn();
      if (done) setMsg({ ok: true, text: done });
      else nav('/me');
    } catch (e) {
      setMsg({ text: authMessage(e) });
    } finally {
      setBusy(false);
    }
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (mode === 'in') run(() => signInEmail(email.trim(), pw));
    else if (mode === 'up') run(() => signUpEmail(email.trim(), pw, name.trim()));
    else run(() => resetPassword(email.trim()), '비밀번호를 다시 정하는 메일을 보냈습니다. 메일함을 확인해 주세요.');
  };

  return (
    <>
      <header className="band top">
        <div className="in">
          <div>
            <h1>로그인</h1>
            <p>로그인하지 않아도 모든 내용을 보고 퀴즈를 풀 수 있습니다. 로그인하면 이 기기의 기록이 계정으로 합쳐져, 폰과 컴퓨터 어디서든 이어서 볼 수 있습니다.</p>
          </div>
        </div>
      </header>
      <main className="page login">
        {!firebaseReady ? (
          <p className="muted">이 배포에는 로그인 설정이 없습니다. 기록은 이 기기에만 저장됩니다.</p>
        ) : account ? (
          <div className="prog">
            <h3>{account.name ?? account.email} 님, 로그인되어 있습니다</h3>
            <p className="psync">{account.email}</p>
            <div className="pbtns">
              <Link className="btn main" to="/me">내 학습 보기</Link>
              <button type="button" onClick={() => signOut()}>로그아웃</button>
            </div>
          </div>
        ) : (
          <div className="prog">
            <button type="button" className="btn google" disabled={busy} onClick={() => run(signInGoogle)}>
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z"/></svg>
              Google 계정으로 계속
            </button>

            <div className="or"><span>또는 이메일</span></div>

            <form onSubmit={submit} className="form">
              {mode === 'up' && (
                <label>이름(선택)<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
              )}
              <label>이메일<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" inputMode="email" /></label>
              {mode !== 'reset' && (
                <label>
                  비밀번호{mode === 'up' && ' (6자 이상)'}
                  <input type="password" required minLength={6} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete={mode === 'up' ? 'new-password' : 'current-password'} />
                </label>
              )}
              <button type="submit" className="btn main" disabled={busy}>
                {mode === 'in' ? '로그인' : mode === 'up' ? '가입하기' : '재설정 메일 보내기'}
              </button>
            </form>
            {msg && <p className={msg.ok ? 'msg ok' : 'msg'} role="alert">{msg.text}</p>}
            <div className="pbtns">
              {mode !== 'in' && <button type="button" onClick={() => setMode('in')}>로그인으로</button>}
              {mode !== 'up' && <button type="button" onClick={() => setMode('up')}>처음이에요 · 가입</button>}
              {mode !== 'reset' && <button type="button" onClick={() => setMode('reset')}>비밀번호를 잊었어요</button>}
            </div>
          </div>
        )}
      </main>
    </>
  );
}
