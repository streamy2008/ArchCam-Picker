import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-[76px] md:bottom-4 left-4 right-4 sm:right-auto z-50 flex items-center gap-2 bg-[#111315] text-white border border-[#C8281E] px-3.5 py-2 text-xs font-medium rounded-[3px] shadow-md"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#C8281E] shrink-0" aria-hidden="true" />
      <span>离线模式 · 正在使用本地缓存数据，所有计算与清单均可正常查阅</span>
    </div>
  );
};
