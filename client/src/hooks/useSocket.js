import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

/**
 * Socket.io client; uses same-origin proxy in Vite dev (see vite.config.js).
 */
export function useSocket(token) {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!token) {
      setSocket(null);
      setConnected(false);
      return undefined;
    }
    const url = import.meta.env.VITE_SOCKET_URL || window.location.origin;
    const s = io(url, {
      path: '/socket.io',
      auth: { token },
      transports: ['websocket', 'polling'],
    });
    setSocket(s);
    s.on('connect', () => setConnected(true));
    s.on('disconnect', () => setConnected(false));
    return () => {
      s.disconnect();
      setSocket(null);
      setConnected(false);
    };
  }, [token]);

  return { socket, connected };
}
