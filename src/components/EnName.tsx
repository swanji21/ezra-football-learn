import { canSpeak, speakable, toggleSpeak, useSpeaking } from '../lib/speak';

/** 영어 이름 + 발음 듣기 버튼. 카드 안에서 눌러도 카드는 선택되지 않는다(학습함으로 기록하지 않음). */
export default function EnName({ en }: { en: string }) {
  const st = useSpeaking(en);
  if (!canSpeak || !speakable(en)) return <span className="en">{en}</span>;
  return (
    <span className="en">
      {en}
      <button
        type="button"
        className={'say ' + st}
        aria-label={st === 'on' ? `${en} 발음 멈추기` : `${en} 발음 듣기`}
        title={st === 'fail' ? '이 기기에서 영어 음성을 재생하지 못했습니다' : '발음 듣기'}
        onClick={(e) => {
          e.stopPropagation();
          toggleSpeak(en);
        }}
        onKeyDown={(e) => e.stopPropagation()}
      >
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor" />
          {st === 'fail' ? <path d="m16 9.5 5 5m0-5-5 5" /> : <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.3 6.5a7.8 7.8 0 0 1 0 11" />}
        </svg>
      </button>
      {st === 'fail' && <small role="status">재생하지 못했습니다</small>}
    </span>
  );
}
