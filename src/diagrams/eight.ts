// 8인제 가이드의 전술판 그림. reference/8v8-rules.html 의 그리기 함수와 D 객체를
// 좌표 그대로 옮겼다(68 × 48m, 1m = 10, 공격 방향 →). 바탕 경기장은 field.ts 의 fieldEight().
/* eslint-disable */
import { FORMATIONS } from '../content/eight.ts';

type K = 'run' | 'pass' | 'm' | 'bad';
type T = 'a' | 'o';

const P = (x: number, y: number, t: T) => `<circle cx="${x}" cy="${y}" r="13" fill="${t == 'o' ? '#e8452c' : '#ffd84a'}" stroke="#0d4a28" stroke-width="3"/>`;
const B = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="6" fill="#fff" stroke="#111" stroke-width="2"/>`;
const ST: Record<K, string> = {
  run: 'stroke="#ffd84a" stroke-dasharray="10 8" class="run"',
  pass: 'stroke="#fff"',
  m: 'stroke="#ffd84a"',
  bad: 'stroke="#ff8a75" stroke-dasharray="4 8"',
};
const MK: Record<K, string> = { run: 'my', pass: 'mw', m: 'my', bad: 'mr' };
const A = (x1: number, y1: number, x2: number, y2: number, k: K = 'pass') =>
  `<path d="M${x1} ${y1}L${x2} ${y2}" fill="none" stroke-width="4" ${ST[k]} marker-end="url(#${MK[k]})"/>`;
const Q = (x1: number, y1: number, cx: number, cy2: number, x2: number, y2: number, k: K = 'pass') =>
  `<path d="M${x1} ${y1}Q${cx} ${cy2} ${x2} ${y2}" fill="none" stroke-width="4" ${ST[k]} marker-end="url(#${MK[k]})"/>`;
const DM = (x1: number, y1: number, x2: number, y2: number) => A(x1, y1, x2, y2, 'm') + A(x2, y2, x1, y1, 'm');
const L = (x: number, y: number, t: string, a = 'middle') => `<text class="lab" x="${x}" y="${y}" text-anchor="${a}">${t}</text>`;
const C = (x: number, y: number, r: number) => `<circle cx="${x}" cy="${y}" r="${r}" fill="rgba(255,216,74,.12)" stroke="#ffd84a" stroke-width="3" stroke-dasharray="8 6"/>`;
const ZR = (x: number, y: number, w: number, h: number, f = 'rgba(232,69,44,.2)') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="#ff9d8c" stroke-width="3" stroke-dasharray="8 6"/>`;
/** 하프라인 강조 */
const HL = (c = '#ffd84a') => `<line x1="340" y1="0" x2="340" y2="480" stroke="${c}" stroke-width="4" stroke-dasharray="12 8"/>`;
/** 금지 표시 */
const X = (x: number, y: number) => `<path d="M${x - 12} ${y - 12}l24 24M${x + 12} ${y - 12}l-24 24" stroke="#ff8a75" stroke-width="6"/>`;

export const EIGHT_DIAGRAMS: Record<string, () => string> = {
 field:()=>DM(555,420,680,420)+L(617,410,'12.5m')+DM(635,140,680,140)+L(657,128,'4.5')+DM(595,240,680,240)+L(630,230,'8.5m')+DM(340,240,410,240)+L(375,228,'7m')+DM(0,505,680,505)+L(340,497,'터치라인 62~68m')+L(20,30,'골라인 46~50m','start')+L(670,340,'골대 5.7 × 2.15m','end'),
 sub:()=>`<rect x="310" y="470" width="60" height="20" fill="rgba(255,216,74,.55)"/>`+P(300,497,'a')+P(380,465,'a')+A(385,450,430,380,'run')+L(20,420,'교체 구역: 중앙선 양쪽 3m','start')+L(20,445,'나가는 선수에게 조끼를 건네고 입장','start'),
 kickoff:()=>C(340,240,70)+B(340,240)+P(325,215,'a')+P(250,120,'a')+P(250,360,'a')+P(430,170,'o')+P(430,310,'o')+L(340,150,'상대는 7m 밖')+Q(345,240,520,120,680,235,'bad')+L(520,90,'그대로 골인 → 상대 골킥'),
 pk:()=>ZR(555,90,125,300)+B(595,240)+P(580,240,'a')+P(678,240,'o')+P(520,180,'a')+P(520,300,'o')+L(600,70,'페널티 마크 8.5m'),
 offside:()=>`<line x1="520" y1="0" x2="520" y2="480" stroke="#ffd84a" stroke-width="4" stroke-dasharray="12 8"/>`+P(520,160,'o')+P(665,240,'o')+P(560,280,'a')+L(565,325,'오프사이드 위치')+P(380,300,'a')+B(394,306)+A(395,300,545,282)+L(520,470,'뒤에서 두 번째 수비수','middle'),
 throw:()=>B(300,0)+P(300,-4,'a')+C(300,0,20)+L(345,52,'상대는 2m 이상','start')+P(320,40,'o')+P(220,110,'a')+A(296,10,232,98),
 fk:()=>B(450,240)+P(435,240,'a')+[218,240,262].map(y=>P(520,y,'o')).join('')+C(450,240,70)+L(450,155,'7m')+P(665,240,'o')+`<path d="M680 0A70 70 0 0 1 610 0" fill="rgba(255,216,74,.12)" stroke="#ffd84a" stroke-width="3" stroke-dasharray="8 6"/>`+L(600,30,'코너킥도 7m','end'),
 gk:()=>P(645,240,'o').replace('#e8452c','#ffd84a')+B(625,240)+P(590,170,'a')+P(590,320,'a')+A(625,235,600,180)+L(600,120,'박스 안에서 바로 받아도 됨')+L(530,420,'골킥은 골키퍼만','middle'),
 'gk-no':()=>HL()+P(30,240,'a')+B(45,240)+Q(50,235,200,40,430,200,'bad')+X(430,200)+L(420,250,'다른 선수에게 닿기 전에는 불가')+A(50,245,160,330)+P(172,340,'a')+L(190,390,'짧게 연결은 가능'),
 'gk-out':()=>HL()+ZR(0,90,125,300,'rgba(255,255,255,.08)')+P(165,240,'a')+B(180,240)+A(185,238,450,200)+P(462,198,'a')+L(170,300,'박스 밖 터치는 제한 없음'),
 'field-ok':()=>HL()+P(90,330,'a')+B(105,330)+A(110,325,440,170)+P(452,165,'a')+L(120,380,'필드 선수는 박스 안에서도 가능','start')
};

/** 대형 예시: 골키퍼 + 필드 선수 7명 */
for (const f of FORMATIONS) {
  EIGHT_DIAGRAMS[f.id] = () => P(30, 240, 'a') + f.pos.map(([x, y]) => P(x, y, 'a')).join('') + L(220, 465, f.name + ' (골키퍼 + 7명)');
}
