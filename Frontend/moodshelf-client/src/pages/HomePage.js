import React, { useState, useEffect } from 'react';
import axios from 'axios';
import BookCard from '../components/BookCard';
import BookModal from '../components/BookModal';

const GENRES = ['Fiction', 'History', 'Science', 'Fantasy', 'Biography', 'Philosophy', 'Poetry'];

export default function HomePage({ moods, onToast }) {
  const [selectedMood, setSelectedMood] = useState(null);
  const [selectedGenre, setSelectedGenre] = useState(null);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [selectedBook, setSelectedBook] = useState(null);

  useEffect(() => {
    if (!selectedMood) return;
    fetchBooks();
  }, [selectedMood, selectedGenre, page]);

  async function fetchBooks() {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get('/api/books', {
        params: { mood: selectedMood, genre: selectedGenre || undefined, page }
      });
      setBooks(res.data.books);
      setTotal(res.data.total);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not load books.');
      setBooks([]);
    } finally {
      setLoading(false);
    }
  }

  function selectMood(key) {
    setSelectedMood(key);
    setPage(1);
    setBooks([]);
  }

  function selectGenre(genre) {
    setSelectedGenre(prev => prev === genre ? null : genre);
    setPage(1);
  }

  const totalPages = Math.ceil(total / 12);

  return (
    <div>
      <h2 className="section-title">How are you feeling today?</h2>
      <div className="mood-grid">
        {moods.map(mood => (
          <button
            key={mood.key}
            className={`mood-card ${selectedMood === mood.key ? 'selected' : ''}`}
            onClick={() => selectMood(mood.key)}
          >
            <span className="mood-emoji">{mood.emoji}</span>
            <span>{mood.label}</span>
          </button>
        ))}
      </div>

      {selectedMood && (
        <div className="genre-bar">
          <span className="genre-label">filter by genre:</span>
          {GENRES.map(genre => (
            <button
              key={genre}
              className={`genre-pill ${selectedGenre === genre ? 'active' : ''}`}
              onClick={() => selectGenre(genre)}
            >
              {genre}
            </button>
          ))}
        </div>
      )}

      {error && <div className="error-banner">⚠️ {error}</div>}

      {loading ? (
        <div className="loading-state">
          <div className="loading-dots"><span /><span /><span /></div>
          <p>Finding books for your mood...</p>
        </div>
      ) : books.length > 0 ? (
        <>
          <div className="books-grid">
            {books.map(book => (
              <BookCard key={book.key} book={book} onClick={setSelectedBook} onToast={onToast} />
            ))}
          </div>
          {totalPages > 1 && (
            <div className="pagination">
              <button className="page-btn" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
              <span className="page-info">{page} / {totalPages}</span>
              <button className="page-btn" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>Next →</button>
            </div>
          )}
        </>
      ) : selectedMood && !loading && !error ? (
        <div className="empty-state">
          <span className="empty-icon">📚</span>
          <p>No books found. Try a different genre.</p>
        </div>
      ) : null}

      {selectedBook && (
        <BookModal book={selectedBook} onClose={() => setSelectedBook(null)} onToast={onToast} />
      )}
    </div>
  );
}