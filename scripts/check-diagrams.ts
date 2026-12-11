// 옮긴 그림이 원본과 글자 하나까지 같은지 확인한다.
// 원본 결과는 extract-content.mjs 가 원본 HTML의 코드를 실행해 만든 scripts/ref-diagrams.json.
// 실행: node scripts/check-diagrams.ts
import fs from 'node:fs';
import { fieldFifa, fieldLaws, fieldEight } from '../src/diagrams/field.ts';
import { FIFA_DIAGRAMS } from '../src/diagrams/fifa.ts';
import { LAWS_DIAGRAMS } from '../src/diagrams/laws.ts';
import { EIGHT_DIAGRAMS } from '../src/diagrams/eight.ts';
import { FIFA_TERMS } from '../src/content/fifa.ts';

const ref = JSON.parse(fs.readFileSync(new URL('./ref-diagrams.json', import.meta.url), 'utf8')) as Record<string, Record<string, string>>;
const mods = {
  fifa: [fieldFifa, FIFA_DIAGRAMS],
  laws: [fieldLaws, LAWS_DIAGRAMS],
  eight: [fieldEight, EIGHT_DIAGRAMS],
} as const;

let bad = 0;
for (const [m, [field, D]] of Object.entries(mods)) {
  const want = Object.keys(ref[m]), got = Object.keys(D);
  const missing = want.filter((k) => !D[k]), extra = got.filter((k) => !ref[m][k]);
  const diff = want.filter((k) => D[k] && field() + D[k]() !== ref[m][k]);
  console.log(`${m}: 원본 ${want.length}개, 옮김 ${got.length}개, 같음 ${want.length - missing.length - diff.length}개` + (missing.length ? ` · 빠짐 ${missing}` : '') + (extra.length ? ` · 추가 ${extra}` : '') + (diff.length ? ` · 다름 ${diff}` : ''));
  bad += missing.length + extra.length + diff.length;
}
const noDg = FIFA_TERMS.filter((t) => t.dg && !FIFA_DIAGRAMS[t.dg]);
console.log(`FIFA 용어 중 그림 있는 용어 ${FIFA_TERMS.filter((t) => t.dg).length}개, 그림 키 없음 ${noDg.length}개`);
if (bad || noDg.length) process.exit(1);
console.log('모든 그림이 원본과 같습니다.');
