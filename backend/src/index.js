require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const applicationRoutes = require('./routes/applications');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/applications', applicationRoutes);

// Temp debug endpoint - shows Supabase URL being used (no keys)
app.get('/api/debug', (req, res) => {
  const url = process.env.SUPABASE_URL;
  res.json({
    supabase_url: url || 'NOT SET',
    url_valid: url ? url.startsWith('https://') && url.includes('.supabase.co') : false,
    service_key_set: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
  });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found.' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error.' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`JobTrackr API running on http://localhost:${PORT}`);
});
