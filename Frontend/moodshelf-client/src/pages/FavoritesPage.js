import React, { useState } from 'react';
import BookCard from '../components/BookCard';
import BookModal from '../components/BookModal';
import { useFavorites } from '../context/FavoritesContext';

export default function FavoritesPage({ onToast }) {
  const { favorites } = useFavorites();
  const [selectedBook, setSelectedBook] = useState(null);

  const books = favorites.map(f => ({
    key: f.book_key, title: f.title, author: f.author,
    coverId: f.cover_id, year: f.first_publish_year, mood: f.mood,
  }));

  return (
    <div>
      <h2 className="section-title">Saved books</h2>
      {books.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">🔖</span>
          <p>No favorites yet. Save a book you love.</p>
        </div>
      ) : (
        <div className="favorites-grid">
          {books.map(book => (
            <BookCard key={book.key} book={book} onClick={setSelectedBook} onToast={onToast} />
          ))}
        </div>
      )}
      {selectedBook && (
        <BookModal book={selectedBook} onClose={() => setSelectedBook(null)} onToast={onToast} />
      )}
    </div>
  );
}