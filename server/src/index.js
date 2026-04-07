const express = require('express');
const cors = require('cors');
require('dotenv').config();
const supabase = require('./supabaseClient');

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Basic Route
app.get('/', (req, res) => {
  res.json({ message: 'Light Accounting System Backend is running!' });
});

// Example route using Supabase (optional, just to show it works)
app.get('/api/health', (req, res) => {
  if (supabase) {
    res.json({ status: 'ok', database: 'Supabase Client Initialized' });
  } else {
    res.json({ status: 'warning', database: 'Supabase Client NOT Initialized (check .env)' });
  }
});

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
