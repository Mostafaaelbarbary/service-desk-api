require('dotenv').config();
const { Pool } = require('pg');

// A pool reuses a small set of open connections instead of opening
// a brand-new TCP connection to Postgres on every request. This is
// the standard pattern for any Node.js + pg app.
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

pool.on('error', (err) => {
  // Handles unexpected errors on idle clients so the whole process
  // doesn't crash if the DB connection drops.
  console.error('Unexpected error on idle PostgreSQL client', err);
});

module.exports = {
  // Use for simple, one-off queries.
  query: (text, params) => pool.query(text, params),
  // Use when multiple queries must run in the same transaction.
  getClient: () => pool.connect(),
  pool,
};
