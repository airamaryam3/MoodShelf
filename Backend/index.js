require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const { pool, initDB } = require('./db');
const moodMap = require('./moods');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// get all moods
app.get('/api/moods', (req, res) => {
  const moods = Object.entries(moodMap).map(([key, val]) => ({
    key,
    label: val.label,
    emoji: val.emoji,
    color: val.color,
  }));
  res.json(moods);
});

// search books by mood
app.get('/api/books', async (req, res) => {
  const { mood, genre, page = 1 } = req.query;

  if (!mood || !moodMap[mood]) {
    return res.status(400).json({ error: 'Invalid or missing mood' });
  }

  const moodData = moodMap[mood];
  const randomQuery = moodData.queries[Math.floor(Math.random() * moodData.queries.length)];
  const searchQuery = genre ? `${randomQuery} ${genre}` : randomQuery;

  try {
    const response = await axios.get('https://openlibrary.org/search.json', {
      params: {
        q: searchQuery,
        fields: 'key,title,author_name,cover_i,first_publish_year,ratings_average',
        limit: 12,
        offset: (page - 1) * 12,
      },
      timeout: 8000,
    });

    const books = (response.data.docs || [])
      .filter(b => b.title && b.author_name)
      .map(b => ({
        key: b.key,
        title: b.title,
        author: b.author_name[0],
        coverId: b.cover_i || null,
        year: b.first_publish_year || null,
        rating: b.ratings_average ? Math.round(b.ratings_average * 10) / 10 : null,
        mood,
      }));

    pool.query(
      'INSERT INTO search_history (mood, genre, result_count) VALUES ($1, $2, $3)',
      [mood, genre || null, books.length]
    ).catch(err => console.error('history save failed:', err.message));

    res.json({ books, total: response.data.numFound || 0, page: parseInt(page) });

  } catch (err) {
    if (err.code === 'ECONNABORTED') {
      return res.status(504).json({ error: 'OpenLibrary is too slow, try again.' });
    }
    if (err.response) {
      return res.status(502).json({ error: 'OpenLibrary returned an error.' });
    }
    res.status(500).json({ error: 'Something went wrong.' });
  }
});

// get single book detail
app.get('/api/books/detail', async (req, res) => {
  const { key } = req.query;

  if (!key || !key.startsWith('/works/')) {
    return res.status(400).json({ error: 'Invalid book key' });
  }

  try {
    const response = await axios.get(`https://openlibrary.org${key}.json`, { timeout: 8000 });
    const data = response.data;

    let description = null;
    if (data.description) {
      description = typeof data.description === 'string'
        ? data.description
        : data.description.value || null;
    }

    res.json({
      key: data.key,
      title: data.title,
      description,
      subjects: data.subjects ? data.subjects.slice(0, 10) : [],
    });
  } catch (err) {
    res.status(500).json({ error: 'Could not load book details.' });
  }
});

// get favorites
app.get('/api/favorites', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM favorites ORDER BY saved_at DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch favorites.' });
  }
});

// save favorite
app.post('/api/favorites', async (req, res) => {
  const { bookKey, title, author, coverId, firstPublishYear, mood } = req.body;

  if (!bookKey || !title) {
    return res.status(400).json({ error: 'bookKey and title required' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO favorites (book_key, title, author, cover_id, first_publish_year, mood)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (book_key) DO NOTHING
       RETURNING *`,
      [bookKey, title, author || null, coverId || null, firstPublishYear || null, mood || null]
    );
    if (result.rows.length === 0) {
      return res.status(409).json({ message: 'Already in favorites' });
    }
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Could not save favorite.' });
  }
});

// delete favorite
app.delete('/api/favorites/:bookKey', async (req, res) => {
  const bookKey = decodeURIComponent(req.params.bookKey);
  try {
    const result = await pool.query(
      'DELETE FROM favorites WHERE book_key = $1 RETURNING id',
      [bookKey]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.json({ message: 'Removed' });
  } catch (err) {
    res.status(500).json({ error: 'Could not remove.' });
  }
});

// get search history
app.get('/api/history', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM search_history ORDER BY searched_at DESC LIMIT 20'
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch history.' });
  }
});

initDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
});