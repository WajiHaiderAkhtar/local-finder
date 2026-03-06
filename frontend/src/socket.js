import { io } from 'socket.io-client';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const createRetailerSocket = (retailerId, onSearchRequest) => {
  const socket = io(API_BASE_URL, {
    transports: ['websocket'],
  });

  socket.on('connect', () => {
    if (retailerId) {
      socket.emit('registerRetailer', retailerId);
    }
  });

  socket.on('searchRequest', (data) => {
    if (onSearchRequest) {
      onSearchRequest(data, socket);
    }
  });

  return socket;
};

export const createUserOrderSocket = (orderId, onRetailerAccepted) => {
  const socket = io(API_BASE_URL, {
    transports: ['websocket'],
  });

  socket.on('connect', () => {
    if (orderId) {
      socket.emit('joinOrderRoom', orderId);
    }
  });

  socket.on('retailerAccepted', (data) => {
    if (onRetailerAccepted) {
      onRetailerAccepted(data);
    }
  });

  return socket;
};

