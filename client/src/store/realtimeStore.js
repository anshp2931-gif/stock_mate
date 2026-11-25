import { io } from 'socket.io-client';
import { create } from 'zustand';
import { config } from '@/config';














export const useRealtimeStore = create()((set, get) => ({
  socket: null,
  isConnected: false,
  reconnectAttempts: 0,

  connect: (token) => {
    const { socket } = get();
    if (socket?.connected) return;

    const newSocket = io(config.wsUrl, {
      auth: { token },
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: config.realtime.maxReconnectAttempts,
      reconnectionDelay: config.realtime.reconnectIntervalMs,
      timeout: 10_000
    });

    newSocket.on('connect', () => {
      set({ isConnected: true, reconnectAttempts: 0 });
    });

    newSocket.on('disconnect', () => {
      set({ isConnected: false });
    });

    newSocket.on('connect_error', () => {
      set((state) => ({ reconnectAttempts: state.reconnectAttempts + 1 }));
    });

    set({ socket: newSocket });
  },

  disconnect: () => {
    const { socket } = get();
    socket?.disconnect();
    set({ socket: null, isConnected: false, reconnectAttempts: 0 });
  },

  subscribe: (event, callback) => {
    const { socket } = get();
    if (!socket) return () => {};
    socket.on(event, callback);
    return () => socket.off(event, callback);
  },

  emit: (event, data) => {
    const { socket, isConnected } = get();
    if (socket && isConnected) {
      socket.emit(event, data);
    }
  }
}));

export default useRealtimeStore;