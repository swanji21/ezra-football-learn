import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  // firebase 청크(약 650KB)는 첫 화면 뒤에 따로 불러오므로 경고 기준을 높인다
  build: { chunkSizeWarningLimit: 700 },
  plugins: [
    react(),
    VitePWA({
      // 새 버전은 [업데이트] 알림으로 바꾼다(UpdateToast)
      registerType: 'prompt',
      includeAssets: ['icons/favicon.png', 'icons/apple-touch-icon.png'],
      manifest: {
        name: '에스라 축구 학습',
        short_name: 'EZRA 학습',
        description: 'FIFA 축구 언어, 경기 규칙 2026/27, 8인제 규칙을 전술판 그림과 퀴즈로 익히는 에스라 풋볼 클럽 학습 앱',
        lang: 'ko',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'any',
        theme_color: '#0d4a28',
        background_color: '#0d4a28',
        categories: ['education', 'sports'],
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/icons/maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        shortcuts: [
          { name: 'FIFA 용어', url: '/fifa', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
          { name: '경기 규칙', url: '/laws', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
          { name: '8인제', url: '/8v8', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
          { name: '내 학습', url: '/me', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
        ],
      },
      workbox: {
        // 화면 코드·콘텐츠·그림·폰트·아이콘을 모두 미리 캐시 → 비행기 모드에서도 열람
        globPatterns: ['**/*.{js,css,html,woff2,png,svg,webmanifest}'],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        cleanupOutdatedCaches: true,
        // 딥링크(/fifa/unit 등)도 오프라인에서 앱 화면으로. Firebase 로그인 처리 경로는 제외
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/__\//],
      },
    }),
  ],
});
