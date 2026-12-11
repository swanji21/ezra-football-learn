// 앱 아이콘 만들기: assets/logo-source.webp(에스라 풋볼 클럽 아기 코끼리 엠블럼)에서
// 둥근 엠블럼만 오려 내고(바깥 흰 바탕은 투명) public/icons 의 아이콘을 모두 만든다.
// 실행: npm run icons
import sharp from 'sharp';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SRC = path.join(root, 'assets/logo-source.webp');
const OUT = path.join(root, 'public/icons');
const BG = '#0d4a28'; // 테마색

/* ---------- 엠블럼 위치 찾기: 노란 테두리의 바깥 경계 ---------- */
const { data, info } = await sharp(SRC).removeAlpha().raw().toBuffer({ resolveWithObject: true });
let x0 = info.width, x1 = 0, y0 = info.height, y1 = 0;
for (let y = 0; y < info.height; y++)
  for (let x = 0; x < info.width; x++) {
    const i = (y * info.width + x) * 3;
    if (data[i] - data[i + 2] > 80 && data[i + 1] > 120) {
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
  }
const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
const r = Math.min(x1 - x0, y1 - y0) / 2 - 2; // 가장자리 흰 번짐 제외
const side = Math.ceil(r * 2);

/* ---------- 원으로 오려 낸 정사각형 엠블럼(투명 바탕) ---------- */
const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${side}" height="${side}"><circle cx="${side / 2}" cy="${side / 2}" r="${side / 2}" fill="#fff"/></svg>`);
const emblem = await sharp(SRC)
  .extract({ left: Math.round(cx - side / 2), top: Math.round(cy - side / 2), width: side, height: side })
  .ensureAlpha()
  .composite([{ input: mask, blend: 'dest-in' }])
  .png()
  .toBuffer();

const plain = (size, file) => sharp(emblem).resize(size, size).png().toFile(path.join(OUT, file));
/** 단색 바탕 위에 엠블럼(scale: 바탕 대비 크기) */
const onBg = async (size, scale, file, bg = BG) => {
  const logo = await sharp(emblem).resize(Math.round(size * scale)).toBuffer();
  return sharp({ create: { width: size, height: size, channels: 3, background: bg } })
    .composite([{ input: logo, gravity: 'center' }])
    .png()
    .toBuffer()
    .then((b) => sharp(b).flatten({ background: bg }).removeAlpha().png().toFile(path.join(OUT, file))); // 불투명
};

await plain(512, 'icon-512.png'); // purpose any: 투명 바탕 원형
await plain(192, 'icon-192.png');
await plain(64, 'favicon.png');
// maskable: 안드로이드가 원·둥근 사각형으로 잘라도 엠블럼이 다 보이게 안전 영역(80%) 안에
await onBg(512, 0.78, 'maskable-512.png');
await onBg(192, 0.78, 'maskable-192.png');
// iOS 홈 화면: 투명을 검게 칠하므로 흰 바탕 위에 꽉 차게
await onBg(180, 0.94, 'apple-touch-icon.png', '#ffffff');
console.log(`엠블럼 지름 ${side}px → 아이콘 6개`);
