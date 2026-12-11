import { useRegisterSW } from 'virtual:pwa-register/react';

/**
 * 서비스 워커 등록. 새 버전이 배포되면 "새 버전이 있습니다 [업데이트]"를 띄운다.
 * (공부하던 화면이 갑자기 새로고침되지 않도록 바로 바꾸지 않는다.)
 */
export default function UpdateToast() {
  const {
    needRefresh: [need, setNeed],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, reg) {
      // 앱을 오래 켜 두어도 1시간마다 새 버전 확인
      if (reg) setInterval(() => navigator.onLine && reg.update().catch(() => {}), 60 * 60 * 1000);
    },
  });
  if (!need) return null;
  return (
    <div className="toast update" role="status">
      <span>새 버전이 있습니다.</span>
      <button type="button" className="go" onClick={() => updateServiceWorker(true)}>업데이트</button>
      <button type="button" className="x" onClick={() => setNeed(false)}>나중에</button>
    </div>
  );
}
