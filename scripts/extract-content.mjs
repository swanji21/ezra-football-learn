// 원본 HTML(reference/*.html)의 <script> 안 배열을 그대로 읽어 src/content/*.ts 를 만든다.
// 손으로 옮기다 항목이 빠지지 않도록, 원본 코드를 실제로 실행해 값을 얻는다.
// 그림 비교용으로 원본 그리기 결과(field()+D[key]())도 scripts/ref-diagrams.json 에 남긴다.
// 1회용 이전 도구: 생성 뒤에는 src/content/*.ts 가 원본이다. 다시 실행하면 손으로 더한 내용을 덮어쓴다.
// 실행: node scripts/extract-content.mjs
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const read = (f) => fs.readFileSync(path.join(root, 'reference', f), 'utf8');

function run(file, names) {
  const html = read(file);
  let js = html.slice(html.indexOf('<script>') + 8, html.lastIndexOf('</script>'));
  js = js.slice(js.indexOf('{') + 1); // 바깥 블록 { 제거
  js = js.slice(0, js.indexOf('/* ---------- render')); // 데이터 + 그리기 함수까지만
  const doc = { getElementById: () => ({}) };
  return vm.runInNewContext(js + `;({${names.join(',')}})`, { document: doc });
}

const refs = {};
const keep = (mod, D, field) => {
  refs[mod] = {};
  for (const k of Object.keys(D)) refs[mod][k] = field() + D[k]();
};

const json = (v) => JSON.stringify(v);
const lines = (arr) => '[\n' + arr.map((x) => '  ' + json(x)).join(',\n') + ',\n]';
const header = (src) =>
  `// reference/${src} 에서 scripts/extract-content.mjs 로 옮긴 데이터(이후에는 이 파일이 원본).\n// 학습 기록은 id로 저장되므로 내용을 고쳐도 id는 바꾸지 않는다.\n`;

/* ---------------- FIFA ---------------- */
{
  const { CATS, T, D, field } = run('fifa-football-language.html', ['CATS', 'T', 'D', 'field']);
  const NAVN = { frame: '기본 구조', space: '공간·유닛', offer: '오퍼링', move: '움직임', recv: '받기·압박', dist: '배급', pen: '라인 브레이크', def: '수비', contest: '경합', gk: '골키퍼', phase: '경기 국면', efi: 'EFI 지표', data: '통계 표기' };
  const cats = CATS.map(([id, title, lead]) => ({ id, title, lead, nav: NAVN[id] }));
  const terms = T.map((t) => {
    const o = { id: t[1], cat: t[0], ko: t[2], en: t[3], def: t[4], dg: t[5] && D[t[5]] ? t[5] : '' };
    if (t[5] && !D[t[5]]) console.warn('FIFA: 그림 없음', t[1], t[5]);
    if (t[6] === 'n') o.nameOnly = true;
    return o;
  });
  keep('fifa', D, field);
  const out = `${header('fifa-football-language.html')}import type { FifaCat, FifaTerm } from './types';

export const FIFA_CATS: FifaCat[] = ${lines(cats)};

export const FIFA_TERMS: FifaTerm[] = ${lines(terms)};
`;
  fs.writeFileSync(path.join(root, 'src/content/fifa.ts'), out);
  console.log(`FIFA: 분류 ${cats.length}, 용어 ${terms.length}, 그림 있는 용어 ${terms.filter((t) => t.dg).length}, 그림 종류 ${Object.keys(D).length}`);
}

/* ---------------- 경기 규칙 ---------------- */
{
  const r = run('laws-of-the-game.html', ['NEW', 'LAWS', 'RESTART', 'SEV', 'CAUTION', 'SENDOFF', 'GL', 'QZ', 'D', 'field']);
  const news = r.NEW.map((n) => ({ id: n[0], title: n[1], en: n[2], body: n[3], dg: n[4] || '', ...(n[5] === 'opt' ? { opt: true } : {}) }));
  const laws = r.LAWS.map((l, i) => ({ id: l[0], no: i + 1, title: l[1], en: l[2], summary: l[3], points: l[4], dg: l[5] || '' }));
  const sev = r.SEV.map((s) => ({ ko: s[0], en: s[1], desc: s[2], result: s[3], color: s[4] }));
  const gl = r.GL.map((g, i) => ({ id: 'g' + i, ko: g[0], en: g[1], def: g[2] }));
  const qz = r.QZ.map((q, i) => ({ id: 'q' + (i + 1), q: q[0], opts: q[1], a: q[2], why: q[3] }));
  for (const x of [...news, ...laws]) if (x.dg && !r.D[x.dg]) console.warn('LAWS: 그림 없음', x.id, x.dg);
  keep('laws', r.D, r.field);
  const out = `${header('laws-of-the-game.html')}import type { LawsNew, Law, Severity, GlossaryTerm, QuizItem } from './types';

/** 2026/27 변경 */
export const LAWS_NEW: LawsNew[] = ${lines(news)};

/** 17개 조항 */
export const LAWS: Law[] = ${lines(laws)};

/** 재개 방법 비교: 재개 · 직접 득점 · 상대 거리 · 오프사이드 · 인플레이 시점 */
export const RESTART: string[][] = ${lines(r.RESTART)};

export const SEVERITY: Severity[] = ${lines(sev)};

export const CAUTION: string[] = ${lines(r.CAUTION)};

export const SENDOFF: string[] = ${lines(r.SENDOFF)};

/** IFAB 공식 용어집 (id는 원본 카드 id 'g'+순번) */
export const GLOSSARY: GlossaryTerm[] = ${lines(gl)};

/** 상황 퀴즈: a = 정답 보기 번호(0부터) */
export const LAWS_QUIZ: QuizItem[] = ${lines(qz)};
`;
  fs.writeFileSync(path.join(root, 'src/content/laws.ts'), out);
  console.log(`경기 규칙: 변경 ${news.length}, 조항 ${laws.length}, 재개 ${r.RESTART.length}, 경고 ${r.CAUTION.length}, 퇴장 ${r.SENDOFF.length}, 용어 ${gl.length}, 퀴즈 ${qz.length}, 그림 종류 ${Object.keys(r.D).length}`);
}

/* ---------------- 8인제 ---------------- */
{
  const r = run('8v8-rules.html', ['DATA', 'CMP', 'RULES', 'GK', 'COACH', 'LEAGUE', 'AGE', 'FORM', 'QZ', 'D', 'field']);
  const data = r.DATA.map((d) => ({ label: d[0], k8: d[1], k11: d[2], unit: d[3] }));
  const cmp = r.CMP.map((c) => ({ item: c[0], k8: c[1], k11: c[2], diff: !!c[3] }));
  const rules = r.RULES.map((x, i) => ({ id: x[0], no: i + 1, title: x[1], summary: x[2], points: x[3], dg: x[4] || '' }));
  const gk = r.GK.map((g) => ({ id: g[0], title: g[1], en: g[2], body: g[3], dg: g[4] || '' }));
  const coach = r.COACH.map((c) => ({ id: c[0], title: c[1], en: c[2], body: c[3] }));
  const form = r.FORM.map((f) => ({ id: f[0], name: f[1], desc: f[2], pos: f[3] }));
  const qz = r.QZ.map((q, i) => ({ id: 'q' + (i + 1), q: q[0], opts: q[1], a: q[2], why: q[3] }));
  for (const x of [...rules, ...gk]) if (x.dg && !r.D[x.dg]) console.warn('8v8: 그림 없음', x.id, x.dg);
  keep('eight', r.D, r.field);
  const out = `${header('8v8-rules.html')}import type { StudyStat, CompareRow, EightRule, GkRule, CoachRule, Formation, QuizItem } from './types';

/** KFA 2017 비교 연구(선수 1인당) */
export const STUDY: StudyStat[] = ${lines(data)};

/** 8인제 vs 11인제 */
export const COMPARE: CompareRow[] = ${lines(cmp)};

/** KFA 8인제 규칙 13조 */
export const RULES: EightRule[] = ${lines(rules)};

/** 골키퍼 특별 규정 (dg가 빈 항목은 '확인 필요') */
export const GK_RULES: GkRule[] = ${lines(gk)};

export const COACH: CoachRule[] = ${lines(coach)};

/** 2026 초등리그 운영: 항목 · 내용 */
export const LEAGUE: string[][] = ${lines(r.LEAGUE)};

/** 연령별 형태: 연령 · 형태 · 경기장 · 볼 · 오프사이드 */
export const AGE: string[][] = ${lines(r.AGE)};

/** 대형 예시: pos = 필드 선수 7명 좌표(골키퍼 30,240 별도) */
export const FORMATIONS: Formation[] = ${lines(form)};

export const EIGHT_QUIZ: QuizItem[] = ${lines(qz)};
`;
  fs.writeFileSync(path.join(root, 'src/content/eight.ts'), out);
  console.log(`8인제: 연구 ${data.length}, 비교 ${cmp.length}, 규칙 ${rules.length}, GK ${gk.length}, 지도자 ${coach.length}, 리그 ${r.LEAGUE.length}, 연령 ${r.AGE.length}, 대형 ${form.length}, 퀴즈 ${qz.length}, 그림 종류 ${Object.keys(r.D).length}`);
}

fs.writeFileSync(path.join(root, 'scripts/ref-diagrams.json'), JSON.stringify(refs));
