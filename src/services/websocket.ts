import { Client, IMessage } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { WebSocketMessage } from '../types';

const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:8080/ws';

type MessageHandler = (message: WebSocketMessage) => void;

class WebSocketService {
  private client: Client | null = null;
  private handlers: Set<MessageHandler> = new Set();
  private connected = false;

  connect(token: string) {
    if (this.connected) return;

    this.client = new Client({
      webSocketFactory: () => new SockJS(WS_URL),
      connectHeaders: { Authorization: `Bearer ${token}` },
      reconnectDelay: 5000,
      onConnect: () => {
        this.connected = true;
        this.client?.subscribe('/topic/tasks', (msg: IMessage) => {
          try {
            const data: WebSocketMessage = JSON.parse(msg.body);
            this.handlers.forEach(h => h(data));
          } catch (e) {
            console.error('WS parse error', e);
          }
        });
        this.client?.subscribe('/topic/notifications', (msg: IMessage) => {
          try {
            const data: WebSocketMessage = JSON.parse(msg.body);
            this.handlers.forEach(h => h(data));
          } catch (e) {
            console.error('WS parse error', e);
          }
        });
      },
      onDisconnect: () => {
        this.connected = false;
      },
    });

    this.client.activate();
  }

  disconnect() {
    this.client?.deactivate();
    this.connected = false;
    this.handlers.clear();
  }

  addHandler(handler: MessageHandler) {
    this.handlers.add(handler);
  }

  removeHandler(handler: MessageHandler) {
    this.handlers.delete(handler);
  }

  isConnected() {
    return this.connected;
  }
}

export const wsService = new WebSocketService();