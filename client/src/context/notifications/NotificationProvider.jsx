import React, { createContext, useContext, useMemo } from 'react';
import { useAuth } from 'context/auth/AuthProvider';
import NotificationPopup from './NotificationPopup';
import { useNotificationPopup } from './useNotificationPopup';
import { useNotificationRealtime } from './useNotificationRealtime';
import { useNotificationState } from './useNotificationState';

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const { isLoggedIn } = useAuth();
  const {
    closePopupNotification,
    popupNotification,
    showPopupNotification,
  } = useNotificationPopup();
  const notificationState = useNotificationState({
    isLoggedIn,
    onRealtimeNotification: showPopupNotification,
  });
  const { realtimeConnected } = useNotificationRealtime({
    addRealtimeNotification: notificationState.addRealtimeNotification,
    fetchNotifications: notificationState.fetchNotifications,
    fetchUnreadCount: notificationState.fetchUnreadCount,
    isLoggedIn,
  });

  const contextValue = useMemo(
    () => ({
      notifications: notificationState.notifications,
      loading: notificationState.loading,
      error: notificationState.error,
      unreadCount: notificationState.unreadCount,
      realtimeConnected,
      fetchNotifications: notificationState.fetchNotifications,
      markOneRead: notificationState.markOneRead,
      markAllRead: notificationState.markAllRead,
    }),
    [
      notificationState.notifications,
      notificationState.loading,
      notificationState.error,
      notificationState.unreadCount,
      notificationState.fetchNotifications,
      notificationState.markOneRead,
      notificationState.markAllRead,
      realtimeConnected,
    ]
  );

  return (
    <NotificationContext.Provider value={contextValue}>
      {children}
      <NotificationPopup
        notification={popupNotification}
        onClose={closePopupNotification}
      />
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);
