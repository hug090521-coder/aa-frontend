import { io, type Socket } from 'socket.io-client';
import type { Message, Presence } from '@/services/ChatService';

const VITE_BASE_URL = import.meta.env.VITE_BASE_URL;

export class ChatSocketService {
  private socket: Socket | null = null;
  private messageHandlers: Set<(message: Message) => void> = new Set();
  private presenceHandlers: Set<(presence: Presence) => void> = new Set();
  private connectHandlers: Set<() => void> = new Set();
  private disconnectHandlers: Set<() => void> = new Set();
  private currentUserId: string | null = null;
  private isConnecting = false;

  connect(userId: string) {
    if (this.socket && this.socket.connected && this.currentUserId === userId) {
      console.log('Socket already connected for user:', userId);
      return;
    }

    if (this.isConnecting) {
      console.log('Socket connection already in progress');
      return;
    }

    this.disconnect(); // Disconnect any existing connection
    this.isConnecting = true;
    this.currentUserId = userId;

    console.log('Connecting to chat socket for user:', userId);
    
    this.socket = io(VITE_BASE_URL);

    this.socket.on('connect', () => {
      console.log('Connected to chat server for user:', userId);
      this.isConnecting = false;
      
      // Register subscription
      if (this.socket && userId) {
        this.socket.emit('message', { "channel": "_own_", user: userId });
      }

      // Notify all connect handlers
      this.connectHandlers.forEach(handler => {
        handler();
        return undefined;
      });
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from chat server');
      this.isConnecting = false;
      
      // Notify all disconnect handlers
      this.disconnectHandlers.forEach(handler => handler());
    });

    this.socket.on('message', (message: Message | Presence) => {
      console.log('Received message via socket:', JSON.stringify(message));
      
      // Handle Message - check for message properties
      if ('text' in message && 'senderId' in message) {
        this.messageHandlers.forEach(handler => handler(message));
      }
      else if ('event' in message && message.event === 'presence') {
        console.log('Received presence update:', message);
        // Handle presence update logic here
        this.presenceHandlers.forEach(handler => handler(message));
      }
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      this.isConnecting = false;
    });
  }

  disconnect() {
    if (this.socket) {
      console.log('Disconnecting chat socket');
      this.socket.disconnect();
      this.socket = null;
    }
    this.currentUserId = null;
    this.isConnecting = false;
  }

  onMessage(handler: (message: Message) => void) {
    this.messageHandlers.add(handler);
    
    // Return cleanup function
    return () => {
      this.messageHandlers.delete(handler);
    };
  }

  onPresence(handler: (presence: Presence) => void) {
    this.presenceHandlers.add(handler);
    
    // Return cleanup function
    return () => {
      this.presenceHandlers.delete(handler);
    };
  }

  onConnect(handler: () => void) {
    this.connectHandlers.add(handler);
    
    // Return cleanup function
    return () => {
      this.connectHandlers.delete(handler);
    };
  }

  onDisconnect(handler: () => void) {
    this.disconnectHandlers.add(handler);
    
    // Return cleanup function
    return () => {
      this.disconnectHandlers.delete(handler);
    };
  }

  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }

  getCurrentUserId(): string | null {
    return this.currentUserId;
  }

  // Send message through socket (if needed)
  emit(event: string, data: any) {
    if (this.socket && this.socket.connected) {
      this.socket.emit(event, data);
    } else {
      console.warn('Cannot emit - socket not connected');
    }
  }

  // Send presence update
  sendPresenceUpdate(status: 'online' | 'offline' | 'away' | 'busy') {
    if (this.socket && this.socket.connected && this.currentUserId) {
      console.log('Sending presence update:', status);
      this.socket.emit('presence', { 
        userId: this.currentUserId, 
        status 
      });
    } else {
      console.warn('Cannot send presence update - socket not connected or no user ID');
    }
  }
}

// Export singleton instance
export const chatSocketService = new ChatSocketService();
