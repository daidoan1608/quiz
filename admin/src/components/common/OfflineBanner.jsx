import React, { useEffect, useState } from "react";
import { Alert } from "antd";

export const OfflineBanner = () => {
  const [isOffline, setIsOffline] = useState(
    () => typeof navigator !== "undefined" && navigator.onLine === false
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

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);

    return () => {
      if (reconnectTimer) clearTimeout(reconnectTimer);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  if (!isOffline && !showReconnected) {
    return null;
  }

  return (
    <div style={{ position: "sticky", top: 0, zIndex: 1200 }}>
      <Alert
        banner
        type={isOffline ? "warning" : "success"}
        message={
          isOffline
            ? "Đang mất kết nối mạng. Các thao tác quản trị có thể chưa được lưu tới máy chủ."
            : "Đã khôi phục kết nối mạng."
        }
      />
    </div>
  );
};
