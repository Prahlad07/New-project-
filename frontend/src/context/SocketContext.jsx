import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const [alerts, setAlerts] = useState([]);
  const [cityData, setCityData] = useState(null);
  const [wardUpdates, setWardUpdates] = useState({});

  useEffect(() => {
    if (!user) return;

    const socket = io('/', {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      socket.emit('auth', { role: user.role, userId: user._id || user.id });
      socket.emit('subscribe:alerts');
    });

    socket.on('disconnect', () => setConnected(false));

    socket.on('aqi:update', (data) => {
      setWardUpdates((prev) => ({ ...prev, [data.wardId]: data }));
    });

    socket.on('city:update', (data) => setCityData(data));

    socket.on('alert:new', (alert) => {
      setAlerts((prev) => [alert, ...prev].slice(0, 50));
    });

    return () => socket.disconnect();
  }, [user]);

  const subscribeWard = (wardId) => {
    socketRef.current?.emit('subscribe:ward', wardId);
  };

  const dismissAlert = (id) => {
    setAlerts((prev) => prev.filter((a) => a._id !== id && a.id !== id));
  };

  return (
    <SocketContext.Provider value={{ connected, alerts, cityData, wardUpdates, subscribeWard, dismissAlert }}>
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => useContext(SocketContext);
