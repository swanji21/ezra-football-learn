// 경기장 바탕 그림. 원본 세 페이지의 field() 를 그대로 옮겼다.
// full  : 11인제 105×68m (1m = 10), viewBox -30 -30 1110 740
// eight : 8인제 68×48m (1m = 10),  viewBox -30 -30 740 540

export type PitchVariant = 'full' | 'eight';

export const VIEWBOX: Record<PitchVariant, string> = {
  full: '-30 -30 1110 740',
  eight: '-30 -30 740 540',
};

const mk = (id: string, c: string) =>
  `<marker id="${id}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`;
const W = 'fill="none" stroke="rgba(255,255,255,.8)" stroke-width="3"';

/** FIFA 사전의 11인제 경기장(페널티 아크·마크·코너 아크 없음) */
export function fieldFifa(): string {
  let s = `<defs>${mk('mw', '#fff')}${mk('my', '#ffd84a')}${mk('mr', '#ff8a75')}</defs>`;
  for (let i = 0; i < 10; i++) s += `<rect x="${i * 105}" y="0" width="105" height="680" fill="${i % 2 ? '#1a7a43' : '#1d8549'}"/>`;
  s += `<rect x="0" y="0" width="1050" height="680" ${W}/><line x1="525" y1="0" x2="525" y2="680" ${W}/><circle cx="525" cy="340" r="91.5" ${W}/>`;
  s += `<rect x="885" y="138" width="165" height="404" ${W}/><rect x="995" y="248" width="55" height="184" ${W}/><rect x="0" y="138" width="165" height="404" ${W}/><rect x="0" y="248" width="55" height="184" ${W}/>`;
  s += `<rect x="1050" y="304" width="18" height="72" ${W}/><rect x="-18" y="304" width="18" height="72" ${W}/>`;
  return s;
}

/** 경기 규칙의 11인제 경기장(페널티 아크·마크·코너 아크 포함) */
export function fieldLaws(): string {
  let s = `<defs>${mk('mw', '#fff')}${mk('my', '#ffd84a')}</defs>`;
  for (let i = 0; i < 10; i++) s += `<rect x="${i * 105}" y="0" width="105" height="680" fill="${i % 2 ? '#1a7a43' : '#1d8549'}"/>`;
  s += `<rect x="0" y="0" width="1050" height="680" ${W}/><line x1="525" y1="0" x2="525" y2="680" ${W}/><circle cx="525" cy="340" r="91.5" ${W}/>`;
  s += `<rect x="885" y="138" width="165" height="404" ${W}/><rect x="995" y="248" width="55" height="184" ${W}/><rect x="0" y="138" width="165" height="404" ${W}/><rect x="0" y="248" width="55" height="184" ${W}/>`;
  s += `<path d="M885 266A91.5 91.5 0 0 0 885 414M165 266A91.5 91.5 0 0 1 165 414" ${W}/><circle cx="940" cy="340" r="4" fill="#fff"/><circle cx="110" cy="340" r="4" fill="#fff"/>`;
  s += `<path d="M1040 0A10 10 0 0 0 1050 10M1050 670A10 10 0 0 0 1040 680M0 10A10 10 0 0 0 10 0M10 680A10 10 0 0 0 0 670" ${W}/>`;
  s += `<rect x="1050" y="304" width="18" height="72" ${W}/><rect x="-18" y="304" width="18" height="72" ${W}/>`;
  return s;
}

/** 8인제 경기장 */
export function fieldEight(): string {
  let s = `<defs>${mk('mw', '#fff')}${mk('my', '#ffd84a')}${mk('mr', '#ff8a75')}</defs>`;
  for (let i = 0; i < 8; i++) s += `<rect x="${i * 85}" y="0" width="85" height="480" fill="${i % 2 ? '#1a7a43' : '#1d8549'}"/>`;
  s += `<rect x="0" y="0" width="680" height="480" ${W}/><line x1="340" y1="0" x2="340" y2="480" ${W}/><circle cx="340" cy="240" r="70" ${W}/><circle cx="340" cy="240" r="3" fill="#fff"/>`;
  s += `<rect x="0" y="90" width="125" height="300" ${W}/><rect x="0" y="165" width="45" height="150" ${W}/><rect x="555" y="90" width="125" height="300" ${W}/><rect x="635" y="165" width="45" height="150" ${W}/>`;
  s += `<path d="M125 183A70 70 0 0 1 125 297M555 183A70 70 0 0 0 555 297" ${W}/><circle cx="85" cy="240" r="3" fill="#fff"/><circle cx="595" cy="240" r="3" fill="#fff"/>`;
  s += `<path d="M670 0A10 10 0 0 0 680 10M680 470A10 10 0 0 0 670 480M0 10A10 10 0 0 0 10 0M10 480A10 10 0 0 0 0 470" ${W}/>`;
  s += `<rect x="680" y="211" width="14" height="57" ${W}/><rect x="-14" y="211" width="14" height="57" ${W}/>`;
  s += `<line x1="310" y1="480" x2="310" y2="494" ${W}/><line x1="370" y1="480" x2="370" y2="494" ${W}/>`;
  return s;
}
