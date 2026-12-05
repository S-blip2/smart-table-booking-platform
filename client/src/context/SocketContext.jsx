import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Socket server url (in dev, proxies to localhost:5000)
    const socketServerUrl = window.location.hostname === 'localhost' ? 'http://localhost:5000' : '/';
    
    const socketInstance = io(socketServerUrl, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000
    });

    socketInstance.on('connect', () => {
      setIsConnected(true);
      if (user && user._id) {
        socketInstance.emit('join:user', user._id);
        if (user.role === 'owner') {
          socketInstance.emit('join:owner', user._id);
        }
      }
    });

    socketInstance.on('disconnect', () => {
      setIsConnected(false);
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, []);

  // When user signs in or out, join appropriate rooms
  useEffect(() => {
    if (socket && isConnected && user) {
      socket.emit('join:user', user._id || user.id);
      if (user.role === 'owner') {
        socket.emit('join:owner', user._id || user.id);
      }
    }
  }, [user, socket, isConnected]);

  const joinRestaurant = (restaurantId) => {
    if (socket && restaurantId) {
      socket.emit('join:restaurant', restaurantId);
    }
  };

  const leaveRestaurant = (restaurantId) => {
    if (socket && restaurantId) {
      socket.emit('leave:restaurant', restaurantId);
    }
  };

  return (
    <SocketContext.Provider value={{ socket, isConnected, joinRestaurant, leaveRestaurant }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext) || {};
}
