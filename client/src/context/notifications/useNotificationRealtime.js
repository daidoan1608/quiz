import { useEffect, useRef, useState } from 'react';

export const useNotificationRealtime = ({
  addRealtimeNotification,
  fetchNotifications,
  fetchUnreadCount,
  isLoggedIn,
}) => {
  const [realtimeConnected, setRealtimeConnected] = useState(false);
  const stompClientRef = useRef(null);
  const hasConnectedOnceRef = useRef(false);

  useEffect(() => {
    if (!isLoggedIn) {
      hasConnectedOnceRef.current = false;
      if (stompClientRef.current) {
        stompClientRef.current.deactivate();
        stompClientRef.current = null;
      }
      setRealtimeConnected(false);
      return undefined;
    }

    let cancelled = false;
    let activeClient = null;

    import('./notificationRealtime')
      .then(({ createNotificationClient, subscribeNotificationTopics }) => {
        if (cancelled) {
          return;
        }

        const client = createNotificationClient({
          onConnect: () => {
            if (cancelled) {
              return;
            }
            setRealtimeConnected(true);
            subscribeNotificationTopics(client, addRealtimeNotification);
            if (hasConnectedOnceRef.current) {
              fetchNotifications();
            } else {
              hasConnectedOnceRef.current = true;
            }
          },
          onStompError: (frame) => {
            if (cancelled) return;
            setRealtimeConnected(false);
            console.error('STOMP error:', frame.headers?.message || frame.body);
          },
          onWebSocketClose: () => {
            if (cancelled) return;
            setRealtimeConnected(false);
            fetchUnreadCount();
          },
          onWebSocketError: () => {
            if (cancelled) return;
            setRealtimeConnected(false);
          },
        });

        activeClient = client;
        stompClientRef.current = client;
        client.activate();
      })
      .catch((error) => {
        console.error('Failed to load realtime notifications client:', error);
      });

    return () => {
      cancelled = true;
      setRealtimeConnected(false);
      if (activeClient) {
        activeClient.deactivate();
        if (stompClientRef.current === activeClient) {
          stompClientRef.current = null;
        }
      }
    };
  }, [addRealtimeNotification, fetchNotifications, fetchUnreadCount, isLoggedIn]);

  return { realtimeConnected };
};
