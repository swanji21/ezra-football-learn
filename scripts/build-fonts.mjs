// 앱에서 실제로 쓰는 글자만 남긴 폰트(woff2)를 public/fonts 에 만든다.
// Noto Sans KR 원본은 굵기마다 6MB라 통째로 미리 캐시하기 어렵다. 콘텐츠 글자만 추리면 수백 KB가 되어
// 서비스 워커가 미리 캐시할 수 있고, 비행기 모드에서도 원본과 같은 글꼴로 보인다.
// 빌드 전에 자동 실행된다(npm run build → prebuild). 콘텐츠를 고치면 다시 만들어진다.
import fs from 'node:fs';
import path from 'node:path';
import subsetFont from 'subset-font';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = path.join(root, 'public/fonts');
fs.mkdirSync(out, { recursive: true });

/* ---------- 쓰는 글자 모으기: src 아래 모든 소스 + index.html ---------- */
const files = [];
const walk = (d) => {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, f.name);
    if (f.isDirectory()) walk(p);
    else if (/\.(tsx?|css|html)$/.test(f.name)) files.push(p);
  }
};
walk(path.join(root, 'src'));
files.push(path.join(root, 'index.html'));

const chars = new Set();
for (let c = 0x20; c <= 0x7e; c++) chars.add(String.fromCharCode(c)); // 영문·숫자·기호(검색 입력 포함)
for (const c of '·…→←↑↓①②③④⑤⑥⑦⑧⑨○●✓×–—‘’“”「」≈↑') chars.add(c);
for (const f of files) for (const c of fs.readFileSync(f, 'utf8')) if (c.codePointAt(0) > 0x7e) chars.add(c);
// 화면에서 쓰는 날짜·숫자 형식(toLocaleString 'ko-KR')에 나오는 글자
for (const c of '오전후월일시분년') chars.add(c);
const text = [...chars].join('');

/* ---------- 폰트별로 추리기 ---------- */
const NOTO = '@expo-google-fonts/noto-sans-kr';
const FONTS = [
  { src: `${NOTO}/400Regular/NotoSansKR_400Regular.ttf`, out: 'noto-sans-kr-400.woff2', family: 'Noto Sans KR', weight: 400 },
  { src: `${NOTO}/500Medium/NotoSansKR_500Medium.ttf`, out: 'noto-sans-kr-500.woff2', family: 'Noto Sans KR', weight: 500 },
  { src: `${NOTO}/700Bold/NotoSansKR_700Bold.ttf`, out: 'noto-sans-kr-700.woff2', family: 'Noto Sans KR', weight: 700 },
  { src: '@expo-google-fonts/black-han-sans/400Regular/BlackHanSans_400Regular.ttf', out: 'black-han-sans-400.woff2', family: 'Black Han Sans', weight: 400 },
];

let css = '/* scripts/build-fonts.mjs 가 만든 파일. 앱에서 쓰는 글자만 담은 자체 호스팅 폰트. */\n';
let total = 0;
for (const f of FONTS) {
  const src = fs.readFileSync(path.join(root, 'node_modules', f.src));
  const buf = await subsetFont(src, text, { targetFormat: 'woff2' });
  fs.writeFileSync(path.join(out, f.out), buf);
  total += buf.length;
  console.log(`${f.out}  ${(buf.length / 1024).toFixed(0)} KB`);
  css += `@font-face{font-family:"${f.family}";font-style:normal;font-weight:${f.weight};font-display:swap;src:url("/fonts/${f.out}") format("woff2")}\n`;
}
fs.writeFileSync(path.join(root, 'src/styles/fonts.css'), css);
console.log(`글자 ${chars.size}개 · 합계 ${(total / 1024).toFixed(0)} KB`);
