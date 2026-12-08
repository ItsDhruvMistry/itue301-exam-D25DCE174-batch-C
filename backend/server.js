require('dotenv').config();
const express = require('express');
const cors = require('cors');
const requestLogger = require('./middleware/requestLogger');
const authRoutes = require('./routes/auth');
const hubRoutes = require('./routes/hubs');
const parcelRoutes = require('./routes/parcels');

const app = express();

// Middleware pipeline: requestLogger -> express.json() -> routes -> 404 -> error handler
app.use(cors({ exposedHeaders: ['X-Cache'] }));
app.use(requestLogger);
app.use(express.json());

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Global error handler (no stack trace)
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal server error',
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`SwiftParcel server running on port ${PORT}`);
});
