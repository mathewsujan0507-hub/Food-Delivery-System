// server.js — entry point
require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const path    = require('path');
const { testConnection } = require('./config/db');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ──────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Serve frontend ──────────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, 'public')));

// ── API routes ──────────────────────────────────────────────────────────────
app.use('/api', require('./routes/api'));

// ── Catch-all → index.html ──────────────────────────────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ── Start ───────────────────────────────────────────────────────────────────
async function start() {
  const ok = await testConnection();
  if (!ok) {
    console.warn('⚠️  DB not connected — start the database and restart the server.');
  }
  app.listen(PORT, () => {
    console.log(`\n🚀 FoodFlow server running at http://localhost:${PORT}`);
    console.log(`   Database: ${(process.env.DB_TYPE || 'mysql').toUpperCase()}`);
    console.log(`   Press Ctrl+C to stop\n`);
  });
}
start();
