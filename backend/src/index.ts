import express from 'express';
import { createServer } from 'http';
import { Server, Socket } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDatabase } from './config/database';
import messageRoutes from './routes/messageRoutes';
import pagerRoutes from './routes/pagerRoutes';
import { Message } from './models/Message';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173'
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/messages', messageRoutes);
app.use('/api/pagers', pagerRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// WebSocket connection handling
io.on('connection', (socket: Socket) => {
  console.log(`🔌 Client connected: ${socket.id}`);

  // Join pager room
  socket.on('join:pager', (pagerId: string) => {
    socket.join(`pager:${pagerId}`);
    console.log(`📟 Client ${socket.id} joined pager: ${pagerId}`);
  });

  // Leave pager room
  socket.on('leave:pager', (pagerId: string) => {
    socket.leave(`pager:${pagerId}`);
    console.log(`👋 Client ${socket.id} left pager: ${pagerId}`);
  });

  // Send message event
  socket.on('message:send', async (data: {
    pagerId: string;
    senderName: string;
    content: string;
    messageType?: 'text' | 'numeric';
  }) => {
    try {
      const message = new Message({
        pagerId: data.pagerId,
        senderName: data.senderName,
        content: data.content,
        messageType: data.messageType || 'text'
      });

      await message.save();

      // Emit to all clients in the pager room
      io.to(`pager:${data.pagerId}`).emit('message:received', {
        message,
        vibrate: true
      });

      socket.emit('message:sent', { success: true, message });
    } catch (error) {
      console.error('Error sending message via WebSocket:', error);
      socket.emit('message:error', { error: 'Failed to send message' });
    }
  });

  // Typing indicator
  socket.on('typing:start', (data: { pagerId: string; senderName: string }) => {
    socket.to(`pager:${data.pagerId}`).emit('typing:start', {
      senderName: data.senderName
    });
  });

  socket.on('typing:stop', (data: { pagerId: string }) => {
    socket.to(`pager:${data.pagerId}`).emit('typing:stop');
  });

  socket.on('disconnect', () => {
    console.log(`❌ Client disconnected: ${socket.id}`);
  });
});

// Start server
const PORT = process.env.PORT || 3001;

const startServer = async () => {
  try {
    await connectDatabase();

    httpServer.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📡 WebSocket server ready`);
      console.log(`🌍 CORS enabled for: ${process.env.CORS_ORIGIN || 'http://localhost:5173'}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  httpServer.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});
