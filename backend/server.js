import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import mongoose from 'mongoose';

import { connectDB } from './config/db.js';
import { seedInitialData } from './utils/seedData.js';
import { errorHandler, notFound } from './middleware/errorMiddleware.js';
import { apiLimiter } from './middleware/rateLimiter.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import incidentRoutes from './routes/incidentRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import userRoutes from './routes/userRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const HOST = '0.0.0.0';

// Security Middlewares
app.use(
  helmet({
    crossOriginResourcePolicy: false,
  })
);

// CORS Configuration: support FRONTEND_URL, CLIENT_URL, comma-separated lists, and Vercel domains
const parseAllowedOrigins = () => {
  const envOrigins = [
    process.env.FRONTEND_URL,
    process.env.CLIENT_URL,
  ]
    .filter(Boolean)
    .flatMap((val) => val.split(',').map((o) => o.trim().replace(/\/+$/, '')));

  const defaultProductionOrigins = [
    'https://incident-flow-sigma.vercel.app',
    'https://incident-flow-krishna10kkc.vercel.app',
    'https://incidentflow-tasc.onrender.com',
  ];

  const devOrigins = [
    'http://localhost:5173',
    'http://localhost:3000',
    'http://127.0.0.1:5173',
  ];

  return [...new Set([...envOrigins, ...defaultProductionOrigins, ...devOrigins])];
};

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, or Postman)
      if (!origin) return callback(null, true);

      const cleanOrigin = origin.trim().replace(/\/+$/, '').toLowerCase();
      const allowedOrigins = parseAllowedOrigins().map((o) => o.toLowerCase());
      const isAllowed = allowedOrigins.includes(cleanOrigin);

      // Match explicit allowed origins, localhost in dev, or any Vercel deployment preview/production domain
      if (
        isAllowed ||
        (process.env.NODE_ENV !== 'production' && cleanOrigin.includes('localhost')) ||
        cleanOrigin.endsWith('.vercel.app')
      ) {
        return callback(null, true);
      }

      console.warn(`[CORS Blocked] Origin not allowed: ${origin}`);
      return callback(null, false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
    optionsSuccessStatus: 200,
  })
);

// Explicit OPTIONS preflight handler for all routes
app.options('*', cors());

// Logging
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Request parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Apply rate limiter to general API routes
app.use('/api', apiLimiter);

// Root Endpoint (prevents 404 on deployment root URL checks)
app.get('/', (req, res) => {
  const isConnected = mongoose.connection.readyState === 1;
  res.status(200).json({
    success: true,
    message: 'IncidentFlow API is running successfully',
    database: isConnected ? 'Connected' : 'Disconnected',
  });
});

// Health check endpoints (for deployment platforms like Render / Railway / uptime monitors)
const healthHandler = (req, res) => {
  const isConnected = mongoose.connection.readyState === 1;
  const dbStates = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  const dbStatus = dbStates[mongoose.connection.readyState] || 'unknown';

  const statusCode = isConnected ? 200 : 503;

  res.status(statusCode).json({
    status: isConnected ? 'healthy' : 'unhealthy',
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
    service: 'IncidentFlow API',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    database: {
      status: dbStatus,
      connected: isConnected,
      readyState: mongoose.connection.readyState,
    },
  });
};

app.get('/health', healthHandler);
app.get('/api/health', healthHandler);

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/incidents', incidentRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/users', userRoutes);
app.use('/api/notifications', notificationRoutes);

// Error Handling Middlewares
app.use(notFound);
app.use(errorHandler);

// Connect DB and Start Server
export const startServer = async () => {
  try {
    console.log('[IncidentFlow Server] Connecting to database before accepting requests...');
    await connectDB();
    console.log('[IncidentFlow Server] Database connected successfully.');

    if (process.env.NODE_ENV !== 'test') {
      await seedInitialData(false);
      app.listen(PORT, HOST, () => {
        console.log(`[IncidentFlow Server] Listening on ${HOST}:${PORT} [${process.env.NODE_ENV || 'development'}]`);
      });
    }
  } catch (error) {
    console.error('[IncidentFlow Server Startup Error]', error.message);
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }
};

// Automatically start the server only when executed directly (e.g. node server.js on Render or npm start)
const isDirectRun =
  process.argv[1] &&
  (process.argv[1].endsWith('server.js') || process.argv[1].endsWith('server'));

if (isDirectRun && process.env.NODE_ENV !== 'test') {
  startServer();
}

export default app;
