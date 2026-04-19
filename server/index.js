require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const path = require('path');

const { initDb } = require('./config/db');
const authRoutes = require('./routes/auth');

const app = express();
const PORT = process.env.PORT || 3000;

// The original Aikyam website directory
const SITE_DIR = path.resolve(__dirname, '../../OneDrive/Documentos/GitHub/Akiyam-Webiste');

// Security headers
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", 'https://fonts.googleapis.com', "'unsafe-inline'"],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:'],
      frameSrc: ["'self'", 'https://forms.gle', 'https://docs.google.com', 'https://forms.fillout.com', 'https://www.youtube.com'],
      connectSrc: ["'self'"],
    },
  },
}));

app.use(cors({
  origin: `http://localhost:${PORT}`,
  credentials: true,
}));

app.use(express.json());

// Rate limiting on auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: 'Too many attempts. Please try again in 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/auth', authLimiter);
app.use('/api/auth', authRoutes);

// Serve the original Aikyam website as static files
app.use(express.static(SITE_DIR));

// Fallback to index.html for any non-API, non-file routes
app.get('*', (req, res) => {
  res.sendFile(path.join(SITE_DIR, 'index.html'));
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error.' });
});

// Initialize DB before accepting connections
initDb().then(() => {
  app.listen(PORT, () => {
    console.log(`Aikyam server running at http://localhost:${PORT}`);
    console.log(`Serving site from: ${SITE_DIR}`);
  });
}).catch((err) => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});
