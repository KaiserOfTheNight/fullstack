import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import http from 'http';
import { Server } from 'socket.io';
import path from 'path';
import { fileURLToPath } from 'url';

// hello 

// Load environment variables
dotenv.config();

// App setup
const app = express();
const isProduction = process.env.NODE_ENV === 'production';
const PORT = 5000;

// Middleware
if (!isProduction) {
  app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true,
  }));
}

app.use(express.json({ limit: '50mb' }));
app.use(cookieParser());

// Import database connection and routes
import { connectDB } from './lib/db.js';
import AuthRoutes from './routes/auth.route.js';
import StadiumRoutes from './routes/stadium.route.js';
import OwnerRoutes from './routes/owner.route.js';
import AdminRoutes from './routes/admin.route.js';
import ContactRoutes from './routes/contact.route.js';

// API routes
app.use('/api/auth', AuthRoutes);
app.use('/api/stadium', StadiumRoutes);
app.use('/api/owner', OwnerRoutes);
app.use('/api/admin', AdminRoutes);
app.use('/api/contact', ContactRoutes);

// Serve frontend in production
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

if (isProduction) {
  app.use(express.static(path.join(__dirname, '../dist')));
  app.get(/.*/, (req, res) => {
    res.sendFile(path.join(__dirname, '../dist/index.html'));
  });
}

// Create HTTP server and setup Socket.IO
const server = http.createServer(app);

const io = new Server(server, isProduction ? {} : {
  cors: {
    origin: 'http://localhost:5173',
    credentials: true,
  },
});

io.on('connection', (socket) => {
  console.log('Socket connected:', socket.id);

  socket.on('disconnect', () => {
    console.log('Socket disconnected:', socket.id);
  });

  socket.on('error', (err) => {
    console.error('Socket error:', err);
  });
});

app.set('io', io);

// Start server after DB connection
const startServer = async () => {
  try {
    await connectDB();
    server.listen(PORT, () => {
      console.log(`✅ Server running in ${isProduction ? 'production' : 'development'} mode on port ${PORT}`);
    });
  } catch (err) {
    console.error('❌ Failed to connect to database:', err);
    process.exit(1);
  }
};

startServer();

// Global error handlers
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});
