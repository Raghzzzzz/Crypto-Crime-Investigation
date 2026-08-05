import { Server } from 'socket.io';

let io = null;

export const initWebSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST']
    }
  });

  io.on('connection', (socket) => {
    console.log(`[WebSocket] Client Connected: ${socket.id}`);

    socket.emit('system:status', {
      status: 'ONLINE',
      engine: 'SENTINELTRACE AI REALTIME WEBSOCKET STREAMING',
      time: new Date().toISOString()
    });

    socket.on('disconnect', () => {
      console.log(`[WebSocket] Client Disconnected: ${socket.id}`);
    });
  });

  // Simulated Real-Time Live Stream interval (every 12 seconds)
  setInterval(() => {
    if (!io) return;
    
    // Broadcast live block stream event
    const newBlockHeight = 21940115 + Math.floor(Math.random() * 5);
    io.emit('block:new', {
      chain: 'ETH',
      blockNumber: newBlockHeight,
      txCount: 150 + Math.floor(Math.random() * 80),
      timestamp: new Date().toISOString()
    });

    // Randomly broadcast high-risk alert event (20% probability)
    if (Math.random() < 0.25) {
      io.emit('alert:critical', {
        id: `ALERT-${Date.now()}`,
        type: 'CRITICAL',
        title: 'Tornado Cash Inflow Flagged',
        message: 'Wallet 0x71C7... transferred 145 ETH into Tornado Cash Pool.',
        time: 'Just now',
        timestamp: new Date().toISOString()
      });
    }
  }, 12000);

  return io;
};

export const getIO = () => {
  if (!io) throw new Error('WebSocket server not initialized.');
  return io;
};

export const broadcastAlert = (alertData) => {
  if (io) {
    io.emit('alert:critical', alertData);
  }
};

export default { initWebSocket, getIO, broadcastAlert };
