const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const authRoutes = require('./routes/auth.routes');
const ticketRoutes = require('./routes/ticket.routes');
const commentRoutes = require('./routes/comment.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();

// --- Global middleware ---
app.use(helmet());               // sets safe HTTP headers
app.use(cors());                 // allows cross-origin requests (e.g. a frontend on another port)
app.use(express.json());         // parses JSON request bodies
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));        // logs each request to the console
}

// --- Health check (used by CI/CD and uptime checks) ---
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// --- Routes ---
app.use('/api/auth', authRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/tickets/:ticketId/comments', commentRoutes);
app.use('/api/dashboard', dashboardRoutes);

// --- 404 for unknown routes ---
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// --- Centralized error handler - must be registered last ---
app.use(errorHandler);

module.exports = app;
