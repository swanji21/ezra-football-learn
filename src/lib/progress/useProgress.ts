import { useSyncExternalStore } from 'react';
import { getSnapshot, subscribe } from './store';
import type { ModuleKey } from '../../content/types';
import type { SyncState } from './store';

/** 학습 기록 전체(모듈별 기록, 계정, 동기화 상태) */
export const useLearn = () => useSyncExternalStore(subscribe, getSnapshot);
export const useModuleProgress = (m: ModuleKey) => useLearn().progress[m];

export function syncText(s: SyncState, email?: string | null): string {
  switch (s) {
    case 'local':
      return '이 기기에만 저장됨 · 로그인하면 다른 기기에서도 이어서 볼 수 있습니다';
    case 'loading':
      return '계정 기록을 불러오는 중…';
    case 'saving':
      return `계정(${email ?? ''})에 저장하는 중…`;
    case 'synced':
      return `계정(${email ?? ''})에 저장됨 · 껐다 켜도, 다른 기기에서도 이어보기`;
    case 'offline':
      return '오프라인 · 이 기기에 저장해 두고 연결되면 계정에 올립니다';
    case 'denied':
      return '계정 저장 권한이 없습니다(보안 규칙 확인 필요) · 이 기기에는 저장됩니다';
    case 'error':
      return '계정 저장에 실패했습니다 · 이 기기에는 저장됩니다';
  }
}
