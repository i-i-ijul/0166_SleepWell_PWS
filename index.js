const express = require('express');
const { connectDB, db } = require('./src/models');
const routes = require('./src/routes/v1');
require('dotenv').config();

const app = express();

app.use(express.json());

// Memastikan koneksi database tersedia
let dbConnectionPromise = null;

const ensureDBConnection = () => {
  if (!dbConnectionPromise) {
    dbConnectionPromise = connectDB().catch((error) => {
      dbConnectionPromise = null;
      throw error;
    });
  }

  return dbConnectionPromise;
};

// Middleware koneksi database
app.use(async (req, res, next) => {
  try {
    await ensureDBConnection();
    next();
  } catch (error) {
    console.error('Database connection failed:', error);

    res.status(503).json({
      status: 'DOWN',
      message: 'Database connection failed',
      error: error.message
    });
  }
});

// Health Check
app.get('/health', async (req, res) => {
  try {
    await db.sequelize.authenticate();

    res.status(200).json({
      status: 'UP',
      message: 'Server and Database are running smoothly',
      timestamp: new Date().toISOString(),
      database: 'Connected'
    });
  } catch (error) {
    res.status(503).json({
      status: 'DOWN',
      message: 'Database connection failed',
      timestamp: new Date().toISOString(),
      error: error.message
    });
  }
});

// API Routes
app.use('/api/v1', routes);

// Export Express app untuk Vercel
module.exports = app;