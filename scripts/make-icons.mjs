// 에스라 풋볼 클럽 로고(public/icons/icon-512.png)로 maskable 아이콘을 만든다.
// maskable: 안드로이드가 원·둥근 사각형으로 잘라도 로고가 보이도록, 안전 영역(지름 80%) 안에 로고를 두고
// 바탕을 짙은 녹색으로 채운다. 실행: node scripts/make-icons.mjs
import sharp from 'sharp';
import path from 'node:path';

const dir = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../public/icons');
const BG = '#0d4a28';

for (const size of [192, 512]) {
  const logo = await sharp(path.join(dir, 'icon-512.png')).resize(Math.round(size * 0.76)).toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: BG } })
    .composite([{ input: logo, gravity: 'center' }])
    .png()
    .toFile(path.join(dir, `maskable-${size}.png`));
  console.log(`maskable-${size}.png`);
}
