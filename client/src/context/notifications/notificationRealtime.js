import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { CLIENT_API_URL } from 'config/env';

export const resolveWebSocketUrl = () => {
  const apiUrl = CLIENT_API_URL;

  if (apiUrl.startsWith('http')) {
    const baseUrl = apiUrl.replace(/\/api\/v1\/?$/, '').replace(/\/$/, '');
    return `${baseUrl}/ws`;
  }

  return `${window.location.origin}/ws`;
};

export const createNotificationClient = ({
  onConnect,
  onStompError,
  onWebSocketClose,
  onWebSocketError,
}) =>
  new Client({
    webSocketFactory: () => new SockJS(resolveWebSocketUrl()),
    reconnectDelay: 5000,
    debug: () => {},
    onConnect: () => {
      onConnect?.();
    },
    onStompError,
    onWebSocketClose,
    onWebSocketError,
  });

const parseFrameBody = (body) => {
  try {
    return JSON.parse(body);
  } catch (error) {
    console.error('Invalid notification payload:', error);
    return null;
  }
};

export const subscribeNotificationTopics = (client, onMessage) => {
  const handleFrame = (frame) => {
    const payload = parseFrameBody(frame.body);
    if (payload) {
      onMessage(payload);
    }
  };

  client.subscribe('/user/queue/notifications', handleFrame);
  client.subscribe('/topic/notifications/global', handleFrame);
};
