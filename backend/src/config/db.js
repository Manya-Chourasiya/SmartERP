const { Pool } = require('pg');
require('dotenv').config();

console.log('DB URL:', process.env.DATABASE_URL); // temporary debug line

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

pool.connect((err, client, release) => {
  if (err) {
    console.error('DB CONNECTION ERROR:', err.message);
  } else {
    console.log('DB CONNECTED SUCCESSFULLY');
    release();
  }
});

module.exports = pool;