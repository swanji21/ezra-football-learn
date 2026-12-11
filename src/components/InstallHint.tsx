import { useEffect, useState } from 'react';

const KEY = 'ezra-install-hint';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const standalone = () =>
  matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
/** iPhone·iPad(데스크톱 모드 iPad 포함) */
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/**
 * 설치 안내(한 번만):
 * - iOS: 사파리에는 설치 버튼이 없으므로 "공유 → 홈 화면에 추가" 방법을 알려 준다.
 * - 안드로이드·데스크톱 크롬: 브라우저의 설치 창을 여는 [설치] 버튼.
 */
export default function InstallHint() {
  const [mode, setMode] = useState<'ios' | 'prompt' | null>(null);
  const [evt, setEvt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    if (standalone() || localStorage.getItem(KEY)) return;
    if (isIOS()) {
      const t = setTimeout(() => setMode('ios'), 2500);
      return () => clearTimeout(t);
    }
    const on = (e: Event) => {
      e.preventDefault();
      setEvt(e as BeforeInstallPromptEvent);
      setMode('prompt');
    };
    window.addEventListener('beforeinstallprompt', on);
    return () => window.removeEventListener('beforeinstallprompt', on);
  }, []);

  const close = () => {
    localStorage.setItem(KEY, '1');
    setMode(null);
  };
  if (!mode) return null;

  return (
    <div className="install" role="dialog" aria-label="홈 화면에 앱 추가">
      <img src="/icons/icon-192.png" alt="" width="44" height="44" />
      {mode === 'ios' ? (
        <p>
          <b>홈 화면에 추가하면 앱처럼 쓸 수 있어요.</b>
          아래 <ShareIcon /> <b>공유</b> 버튼을 누르고 <b>‘홈 화면에 추가’</b>를 고르세요.
        </p>
      ) : (
        <p>
          <b>에스라 축구 학습을 앱으로 설치할까요?</b>
          홈 화면에서 바로 열리고, 인터넷이 없어도 볼 수 있습니다.
        </p>
      )}
      <div className="install-btns">
        {mode === 'prompt' && evt && (
          <button
            type="button"
            className="btn main"
            onClick={async () => {
              await evt.prompt();
              await evt.userChoice.catch(() => null);
              close();
            }}
          >
            설치
          </button>
        )}
        <button type="button" className="btn" onClick={close}>{mode === 'ios' ? '알겠어요' : '닫기'}</button>
      </div>
    </div>
  );
}

const ShareIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-label="공유 아이콘" style={{ verticalAlign: '-3px' }}>
    <path d="M12 3v12M8 7l4-4 4 4" />
    <path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1" />
  </svg>
);
