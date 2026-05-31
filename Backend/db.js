const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'moodshelf',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
});

async function initDB() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS favorites (
        id SERIAL PRIMARY KEY,
        book_key VARCHAR(100) UNIQUE NOT NULL,
        title VARCHAR(500) NOT NULL,
        author VARCHAR(500),
        cover_id INTEGER,
        first_publish_year INTEGER,
        mood VARCHAR(100),
        saved_at TIMESTAMP DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS search_history (
        id SERIAL PRIMARY KEY,
        mood VARCHAR(100) NOT NULL,
        genre VARCHAR(100),
        result_count INTEGER,
        searched_at TIMESTAMP DEFAULT NOW()
      );
    `);
    console.log('DB tables ready');
  } catch (err) {
    console.error('DB init error:', err.message);
  }
}

module.exports = { pool, initDB };