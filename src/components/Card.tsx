import type { KeyboardEvent, ReactNode } from 'react';
import { useCardPitch } from './CardPitch';
import EnName from './EnName';

interface Props {
  id: string;
  title: string;
  en?: string;
  /** 제목 앞(예: 제1조) */
  pre?: ReactNode;
  /** 오른쪽 태그 */
  tag?: ReactNode;
  /** 전술판 그림이 있는 카드 */
  dg?: boolean;
  on?: boolean;
  done?: boolean;
  onSelect: (id: string) => void;
  children?: ReactNode;
}

/** 용어·조항 카드. 누르면 그림이 있으면 전술판에 그리고, 학습함으로 표시한다. */
export default function Card({ id, title, en, pre, tag, dg, on, done, onSelect, children }: Props) {
  const pitch = useCardPitch(id, dg);
  const key = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect(id);
    }
  };
  return (
    <div
      className={'card' + (dg ? ' dg' : '') + (on ? ' on' : '') + (done ? ' done' : '')}
      data-id={id}
      role="button"
      tabIndex={0}
      aria-label={dg ? `${title} 그림 ${pitch?.open ? '닫기' : '보기'}` : undefined}
      aria-expanded={pitch?.open}
      onClick={() => onSelect(id)}
      onKeyDown={key}
    >
      <div className="h">
        {pre}
        <b>{title}</b>
        {en !== undefined && <EnName en={en} />}
        {pitch?.open ? <Tag kind="d">그림 닫기</Tag> : tag}
      </div>
      {pitch?.figure}
      {children}
    </div>
  );
}

export const Tag = ({ kind, children }: { kind: 'd' | 'n' | 'opt' | 'new' | 'k'; children: ReactNode }) => (
  <span className={'tag ' + kind}>{children}</span>
);
