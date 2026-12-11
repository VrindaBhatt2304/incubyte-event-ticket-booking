
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

import authRoutes from './routes/authRoutes.js';
import eventRoutes from './routes/eventRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';

const app = express();

// ============================================
// SECURITY MIDDLEWARE
// ============================================

app.use(helmet());

app.use(
  cors({
    origin:
      process.env.CLIENT_URL?.split(',') ||
      'http://localhost:5173',
  })
);

app.use(express.json({ limit: '32kb' }));

// ============================================
// AUTHENTICATION RATE LIMITER
// ============================================

// Keep rate limiting enabled outside tests.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
});

// Jest sets NODE_ENV to "test" by default.
// Integration tests create multiple users repeatedly,
// so the limiter is bypassed in that environment.
if (process.env.NODE_ENV !== 'test') {
  app.use('/api/auth', authLimiter);
}

// ============================================
// API ROUTES
// ============================================

app.use('/api/auth', authRoutes);

app.use('/api/events', eventRoutes);

app.use('/api/bookings', bookingRoutes);

// ============================================
// HEALTH CHECK
// ============================================

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Event Ticket Booking API is running',
  });
});

// ============================================
// 404 HANDLER
// ============================================

app.use((req, res) => {
  res.status(404).json({
    error: 'Route not found',
  });
});

// ============================================
// GLOBAL ERROR HANDLER
// ============================================

app.use((err, req, res, next) => {
  // Duplicate event code or unique field
  if (err.code === 11000) {
    return res.status(409).json({
      error: 'Duplicate value',
    });
  }

  // Mongoose validation errors
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      error: err.message,
    });
  }

  // Invalid MongoDB ObjectId
  if (err.name === 'CastError') {
    return res.status(400).json({
      error: 'Invalid identifier',
    });
  }

  // MongoDB transaction write conflicts
  if (
    err.name === 'MongoServerError' &&
    [112, 251].includes(err.code)
  ) {
    return res.status(409).json({
      error: 'Concurrent update conflict. Please retry.',
    });
  }

  if (!err.status) {
    console.error(err);
  }

  return res.status(err.status || 500).json({
    error: err.status
      ? err.message
      : 'Internal server error',
  });
});

export default app;
