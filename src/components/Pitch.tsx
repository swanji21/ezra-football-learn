import { VIEWBOX, fieldEight, fieldFifa, fieldLaws, type PitchVariant } from '../diagrams/field';

/** 바탕 경기장 종류: fifa·laws 는 11인제(laws 는 아크·마크까지), eight 는 8인제 */
export type FieldKind = 'fifa' | 'laws' | 'eight';
const FIELD: Record<FieldKind, () => string> = { fifa: fieldFifa, laws: fieldLaws, eight: fieldEight };

interface Props {
  variant: PitchVariant;
  field?: FieldKind;
  /** 그림 함수(diagrams/*.ts). 없으면 빈 경기장 */
  draw?: () => string;
  label: string;
}

/** 전술판 SVG. 그림은 원본의 문자열 그리기 함수를 그대로 쓴다(내용은 모두 앱 코드 안의 고정값). */
export default function Pitch({ variant, field = variant === 'eight' ? 'eight' : 'laws', draw, label }: Props) {
  let html = FIELD[field]();
  try {
    if (draw) html += draw();
  } catch {
    /* 원본처럼 그림 오류 시 경기장만 */
  }
  return (
    <div className={variant === 'eight' ? 'fig eight' : 'fig'}>
      <svg
        className={variant === 'eight' ? 'eight' : undefined}
        viewBox={VIEWBOX[variant]}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={label}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}
