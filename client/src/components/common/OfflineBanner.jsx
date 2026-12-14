import React, { useEffect, useState } from 'react';

export const OfflineBanner = () => {
  const [isOffline, setIsOffline] = useState(
    () => typeof navigator !== 'undefined' && navigator.onLine === false
  );
  const [showReconnected, setShowReconnected] = useState(false);

  useEffect(() => {
    let reconnectTimer = null;

    const handleOffline = () => {
      if (reconnectTimer) clearTimeout(reconnectTimer);
      setShowReconnected(false);
      setIsOffline(true);
    };

    const handleOnline = () => {
      setIsOffline(false);
      setShowReconnected(true);
      reconnectTimer = window.setTimeout(() => {
        setShowReconnected(false);
      }, 3000);
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);

    return () => {
      if (reconnectTimer) clearTimeout(reconnectTimer);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  if (!isOffline && !showReconnected) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="assertive"
      className={`sticky top-0 z-[1200] flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium border-b transition-colors ${
        isOffline
          ? 'bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/90 dark:text-amber-200 dark:border-amber-800/60'
          : 'bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950/90 dark:text-emerald-200 dark:border-emerald-800/60'
      }`}
    >
      <span className="material-symbols-outlined text-base shrink-0">
        {isOffline ? 'wifi_off' : 'wifi'}
      </span>
      <span>
        {isOffline
          ? 'Đang mất kết nối mạng. Các thay đổi có thể chưa được lưu tới máy chủ.'
          : 'Đã khôi phục kết nối mạng.'}
      </span>
    </div>
  );
};
