import { createContext, useContext, type ReactNode } from 'react';
import Pitch, { type FieldKind } from './Pitch';
import type { BoardItem } from './Board';
import type { PitchVariant } from '../diagrams/field';

interface Value {
  /** 폰 화면: 그림을 카드 안에 펼친다(노트북은 왼쪽 전술판) */
  narrow: boolean;
  opened: ReadonlySet<string>;
  items: Record<string, BoardItem>;
  diagrams: Record<string, () => string>;
  variant: PitchVariant;
  field: FieldKind;
  legend: ReactNode;
}

/** 모듈 화면의 카드들에 그림 정보를 넘긴다 */
export const CardPitchContext = createContext<Value | null>(null);

/** 카드 안 그림의 상태. 카드 안에 펼치는 화면이 아니면 null */
export function useCardPitch(id: string, dg?: boolean) {
  const c = useContext(CardPitchContext);
  const item = c?.items[id];
  if (!c || !c.narrow || !dg || !item?.dg) return null;
  const open = c.opened.has(id);
  return {
    open,
    figure: open ? (
      <div className="card-pitch">
        <Pitch variant={c.variant} field={c.field} draw={c.diagrams[item.dg]} label={`${item.title} 그림`} />
        <div className="legend">{c.legend}</div>
      </div>
    ) : null,
  };
}
