const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const authorRoutes = require('./routes/authorRoutes');
const postRoutes = require('./routes/postRoutes');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

// Enable Cross-Origin Resource Sharing
app.use(cors());

// Parse incoming JSON payloads
app.use(express.json());

// HTTP Request Logger (silenced in test environments)
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Resource Endpoint Mapping
app.use('/authors', authorRoutes);
app.use('/posts', postRoutes);

// Fallback for unmapped API endpoints
app.use((req, res, next) => {
  const error = new Error(`Endpoint ${req.method} ${req.originalUrl} not found`);
  error.status = 404;
  next(error);
});

// Global Error handling middleware
app.use(errorHandler);

module.exports = app;
