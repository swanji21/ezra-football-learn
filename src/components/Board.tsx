import type { ReactNode, Ref } from 'react';
import EnName from './EnName';
import Pitch, { type FieldKind } from './Pitch';
import type { PitchVariant } from '../diagrams/field';
import type { Chip } from '../content/types';

export interface BoardItem {
  title: string;
  en?: string;
  desc: string;
  /** 그림 키 */
  dg: string;
}

interface Props {
  ref?: Ref<HTMLElement>;
  variant: PitchVariant;
  field: FieldKind;
  diagrams: Record<string, () => string>;
  item?: BoardItem;
  legend: ReactNode;
  chips: Chip[];
  active: string;
  onChip: (id: string) => void;
  label: string;
}

/** 전술판: 경기장 + 범례 + 설명 + 칩. 데스크톱에서는 왼쪽에 고정, 폰에서는 위에 놓인다. */
export default function Board({ ref, variant, field, diagrams, item, legend, chips, active, onChip, label }: Props) {
  return (
    <aside className="board" ref={ref} aria-label="전술판">
      <Pitch variant={variant} field={field} draw={item ? diagrams[item.dg] : undefined} label={label} />
      <div className="legend">{legend}</div>
      <div className="cap" aria-live="polite">
        <h3>{item?.title}</h3>
        {item?.en !== undefined && <EnName en={item.en} />}
        <p>{item?.desc}</p>
      </div>
      <div className="chips">
        {chips.map((c) => (
          <button key={c.id} type="button" aria-pressed={active === c.id} onClick={() => onChip(c.id)}>
            {c.label}
          </button>
        ))}
      </div>
    </aside>
  );
}

/** 범례 한 칸 */
export function Key({ color, border, children }: { color: string; border?: boolean; children: ReactNode }) {
  return (
    <span>
      <i style={{ background: color, border: border ? '2px solid #fff' : undefined }} />
      {children}
    </span>
  );
}
