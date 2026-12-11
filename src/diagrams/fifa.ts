// FIFA 축구 언어 사전의 전술판 그림. reference/fifa-football-language.html 의 그리기 함수와 D 객체를
// 좌표 그대로 옮겼다(viewBox 1050 × 680, 공격 방향 →). 바탕 경기장은 field.ts 의 fieldFifa().
/* eslint-disable */
type K = 'run' | 'pass' | 'press' | 'lob';
type T = 'a' | 'o';

const U = (o: number) => [560 + o, 680 + o, 820 + o];
const OPP = (o: number) =>
  [[560, 270], [560, 410], [680, 150], [680, 280], [680, 400], [680, 530], [820, 140], [820, 270], [820, 410], [820, 540]].map(([x, y]) => [x + o, y]);
/** 선수: t = 'a' 우리 팀(노랑), 'o' 상대(빨강) */
const P = (x: number, y: number, t: T, l = '') =>
  `<circle cx="${x}" cy="${y}" r="17" fill="${t == 'o' ? '#e8452c' : '#ffd84a'}" stroke="#0d4a28" stroke-width="3"/>${l ? `<text class="pt" x="${x}" y="${y + 6}">${l}</text>` : ''}`;
/** 볼 */
const B = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="8" fill="#fff" stroke="#111" stroke-width="2"/>`;
const ST: Record<K, string> = {
  run: 'stroke="#ffd84a" stroke-dasharray="14 10" class="run"',
  pass: 'stroke="#fff"',
  press: 'stroke="#ff8a75"',
  lob: 'stroke="#fff" stroke-dasharray="4 10"',
};
const MK: Record<K, string> = { run: 'my', pass: 'mw', press: 'mr', lob: 'mw' };
/** 직선 화살표 */
const A = (x1: number, y1: number, x2: number, y2: number, k: K = 'pass') =>
  `<path d="M${x1} ${y1}L${x2} ${y2}" fill="none" stroke-width="5" ${ST[k]} marker-end="url(#${MK[k]})"/>`;
/** 곡선 화살표 */
const Q = (x1: number, y1: number, cx: number, cy: number, x2: number, y2: number, k: K = 'pass') =>
  `<path d="M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}" fill="none" stroke-width="5" ${ST[k]} marker-end="url(#${MK[k]})"/>`;
/** 구역 */
const Z = (x1: number, y1: number, x2: number, y2: number, f = 'rgba(255,216,74,.28)') =>
  `<rect x="${x1}" y="${y1}" width="${x2 - x1}" height="${y2 - y1}" rx="8" fill="${f}" stroke="rgba(255,216,74,.8)" stroke-width="2" stroke-dasharray="8 6"/>`;
/** 라벨 */
const L = (x: number, y: number, t: string, a = 'middle') => `<text class="lab" x="${x}" y="${y}" text-anchor="${a}">${t}</text>`;
/** 세로선. 원본은 u.map(VL) 로도 부르므로 두 번째 인자에 배열 순번이 들어올 수 있다(원본 동작 유지) */
const VL = (x: number, c: string | number = 'rgba(255,255,255,.55)') =>
  `<line x1="${x}" y1="40" x2="${x}" y2="640" stroke="${c}" stroke-width="3" stroke-dasharray="10 8"/>`;
const opp = (o = 0) => OPP(o).map((p) => P(p[0], p[1], 'o')).join('') + P(1015, 340, 'o');
const poly = (o = 0) =>
  `<polygon points="${[[560, 270], [680, 150], [820, 140], [820, 540], [680, 530], [560, 410]].map(([x, y]) => x + o + ',' + y).join(' ')}" fill="rgba(232,69,44,.16)" stroke="#ff9d8c" stroke-width="3" stroke-dasharray="10 7"/>`;
const recv = (k: 'front' | '12' | '23' | 'behind', offer?: 1) => {
  const [a, b, c] = U(0);
  const z = ({ front: [a - 190, 170, a - 25, 510], '12': [a + 25, 170, b - 25, 510], '23': [b + 25, 170, c - 25, 510], behind: [c + 25, 170, 1040, 510] } as const)[k] as unknown as [number, number, number, number];
  const cx = (z[0] + z[2]) / 2, cy = 340;
  return opp() + Z(...z) + P(380, 300, 'a') + B(398, 312) + (offer ? `<circle cx="${cx}" cy="${cy}" r="32" fill="none" stroke="#fff" stroke-width="3"/>` + L(cx, cy - 48, '!') : A(400, 315, cx - 22, cy - 5)) + P(cx, cy, 'a');
};

export const FIFA_DIAGRAMS: Record<string, () => string> = {
 units:()=>{const u=U(0);return poly()+u.map(VL).join('')+opp()+u.map((x,i)=>L(x,30,'유닛 '+(i+1))).join('');},
 shape:()=>poly()+opp()+P(740,340,'a')+L(740,395,'안')+P(740,610,'a')+L(740,665,'밖'),
 thirds:()=>[350,700].map(x=>VL(x,'#ffd84a')).join('')+L(175,330,'자기 진영 서드')+L(525,330,'미들 서드')+L(875,330,'파이널 서드')+L(525,620,'공격 방향 →'),
 channels:()=>{const ys=[0,138,248,432,542,680],n=['왼쪽','왼쪽 하프','중앙','오른쪽 하프','오른쪽'];let s=VL(700,'#ffd84a');for(let i=0;i<5;i++)s+=`<rect x="700" y="${ys[i]}" width="350" height="${ys[i+1]-ys[i]}" fill="${i%2?'rgba(255,255,255,.12)':'rgba(255,216,74,.18)'}"/>`+L(860,(ys[i]+ys[i+1])/2+9,n[i]);return s+L(350,330,'공격 방향 →');},
 'recv-front':()=>recv('front'),'recv-12':()=>recv('12'),'recv-23':()=>recv('23'),'recv-behind':()=>recv('behind'),
 'offer-front':()=>recv('front',1),'offer-12':()=>recv('12',1),'offer-23':()=>recv('23',1),'offer-behind':()=>recv('behind',1),
 'mv-front':()=>opp()+P(380,340,'a')+B(398,350)+A(600,340,500,340,'run')+P(490,340,'a'),
 'mv-between':()=>poly()+opp()+A(610,210,735,320,'run')+P(750,340,'a')+P(400,330,'a')+B(418,340),
 'mv-in2out':()=>poly()+opp()+A(750,410,750,590,'run')+P(750,610,'a')+P(430,560,'a')+B(448,568),
 'mv-out2in':()=>poly()+opp()+A(750,620,750,440,'run')+P(750,420,'a')+P(430,340,'a')+B(448,350),
 'mv-behind':()=>opp()+VL(820)+A(790,340,925,350,'run')+P(945,350,'a')+P(620,340,'a')+B(638,350),
 'mv-fromfinal':()=>opp()+VL(820)+P(820,205,'a')+A(840,210,935,240,'run')+P(950,245,'a')+L(820,100,'같은 선상에서 출발'),
 'mv-frontfinal':()=>opp()+VL(820)+P(745,340,'a')+A(765,340,930,340,'run')+P(950,340,'a')+L(745,300,'앞에서 출발'),
 'mv-push':()=>OPP(0).filter(p=>!(p[0]==820&&p[1]==410)).map(p=>P(p[0],p[1],'o')).join('')+P(1015,340,'o')+Z(700,360,810,470,'rgba(255,255,255,.18)')+L(755,505,'생긴 공간')+A(820,370,935,370,'run')+P(950,370,'a')+A(840,415,930,415,'press')+P(930,430,'o'),
 'mv-comego':()=>opp()+VL(820)+`<path d="M820 300 L735 300 Q700 300 760 270 L930 250" fill="none" stroke-width="5" ${ST.run} marker-end="url(#my)"/>`+P(950,250,'a')+L(735,345,'내려왔다가 → 뒤로'),
 'mv-off2on':()=>opp()+VL(820,'#ffd84a')+L(830,690,'오프사이드 라인','middle')+P(890,340,'a')+A(870,340,800,340,'run')+P(785,340,'a')+L(890,300,'출발'),
 'pr-none':()=>P(500,340,'a')+B(520,350)+[[600,340],[560,250],[560,430],[420,340]].map(([x,y])=>A(520,345,x,y)).join('')+P(820,200,'o')+P(820,480,'o')+L(500,420,'자유로운 방향'),
 'pr-ind':()=>P(500,340,'a')+B(518,350)+Q(650,250,610,340,560,330,'press')+P(660,240,'o')+A(520,360,560,480)+L(560,530,'유도된 방향'),
 'pr-dir':()=>P(500,340,'a')+B(518,350)+A(640,330,545,342,'press')+P(655,330,'o')+L(560,280,'볼 경합 거리'),
 pushon:()=>P(400,340,'a')+B(418,350)+P(620,250,'a')+A(760,250,650,250,'press')+P(775,250,'o')+L(700,210,'볼 없는 상대에게 접근'),
 'lb-through':()=>poly()+opp()+P(400,340,'a')+B(418,350)+A(420,345,735,340)+P(752,340,'a')+L(680,90,'유닛 1·2 통과'),
 'lb-around':()=>poly()+opp()+P(400,560,'a')+B(418,568)+Q(420,570,560,640,740,615)+P(755,612,'a')+L(600,690,'형태 바깥으로 우회'),
 over:()=>opp()+P(400,340,'a')+B(418,350)+Q(420,340,680,40,925,300,'lob')+P(945,305,'a')+L(680,80,'유닛 위로 띄워 넘김'),
 switch:()=>[138,248,432,542].map(y=>`<line x1="0" y1="${y}" x2="1050" y2="${y}" stroke="rgba(255,255,255,.35)" stroke-width="2" stroke-dasharray="6 8"/>`).join('')+opp(-60)+P(420,80,'a')+B(438,92)+Q(440,95,560,330,450,585)+P(445,605,'a')+L(250,340,'세로 구역 2개 이상'),
 crosses:()=>opp(90)+P(960,640,'a')+B(970,625)+Q(960,620,830,520,965,400)+Q(960,620,1060,520,930,330,'lob')+L(780,480,'인스윙','end')+L(860,290,'로프트','end')+P(940,320,'a'),
 cutback:()=>opp(90)+P(1030,560,'a')+B(1035,545)+A(1020,545,925,410)+P(910,395,'a')+L(820,460,'엔드라인에서 뒤로'),
 prog:()=>opp()+`<path d="M460 340 Q500 320 530 340 T600 340 T660 345" fill="none" stroke-width="5" ${ST.run} marker-end="url(#my)"/>`+P(440,340,'a')+P(675,345,'a')+B(692,352)+L(560,230,'볼을 몰고 유닛 1 통과'),
 'ph-high':()=>opp(-330)+P(1015,340,'o')+P(150,250,'a')+P(150,430,'a')+P(40,340,'a')+B(58,350)+A(230,270,175,255,'press')+A(230,410,175,425,'press')+L(525,330,'상대 진영에서 압박'),
 'ph-hblock':()=>opp(-230)+poly(-230)+L(525,640,'공격 하프에서 촘촘한 형태'),
 'ph-mid':()=>opp()+poly()+L(525,640,'미들 서드에서 촘촘한 형태'),
 'ph-low':()=>opp(85)+poly(85)+L(525,640,'자기 수비 서드에서 박스 보호'),
 'ph-build':()=>P(40,340,'a')+P(150,220,'a')+P(150,460,'a')+P(260,340,'a')+B(168,230)+A(165,230,245,330)+A(60,340,135,225)+L(200,600,'뒤에서부터 짧은 패스'),
 'ph-counter':()=>opp(-200)+P(430,340,'a')+B(448,350)+A(450,345,840,300)+A(470,520,860,480,'run')+P(875,480,'a')+P(855,300,'a')+L(700,610,'뒷공간으로 빠르게'),
 'ph-cp':()=>P(760,300,'o')+B(778,310)+[[650,220],[660,400],[860,200],[870,400]].map(([x,y])=>A(x,y,x+(760-x)*.7,y+(300-y)*.7,'run')+P(x,y,'a')).join('')+L(760,500,'잃은 즉시 되찾기'),
 'ph-rec':()=>P(700,300,'o')+B(718,310)+[[600,200],[650,420],[760,520]].map(([x,y])=>A(x,y,x-250,y,'run')+P(x,y,'a')).join('')+L(500,640,'← 자기 골문으로 복귀'),
 dlh:()=>opp()+VL(820)+A(820,600,1040,600)+A(1040,600,830,600)+L(930,580,'수비 라인 높이')+A(560,80,815,80)+A(815,80,565,80)+L(690,60,'팀 길이'),
 fte:()=>VL(700,'#ffd84a')+[70,193,340,487,610].map((y,i)=>A(560,y,760,y,i%2?'run':'pass')+P(780,y,'a')).join('')+L(900,40,'파이널 서드')+L(260,345,'5개 채널로 진입'),
 fto:()=>P(600,340,'a')+B(618,350)+A(720,320,640,338,'press')+P(735,318,'o')+A(620,350,760,420)+`<path d="M745 405l30 30M775 405l-30 30" stroke="#ff8a75" stroke-width="6"/>`+P(790,430,'o')+L(700,520,'다음 터치에서 볼 상실'),
 xg:()=>opp(90)+P(935,340,'a')+B(955,340)+A(960,340,1045,330)+L(935,300,'PK ≈ 0.7')+P(620,120,'a')+A(640,125,1045,310,'lob')+L(620,85,'먼 거리·좁은 각도 = 낮음')
};
