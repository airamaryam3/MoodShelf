import React from 'react';
import { useFavorites } from '../context/FavoritesContext';

export default function BookCard({ book, onClick, onToast }) {
  const { isFavorited, addFavorite, removeFavorite } = useFavorites();
  const favorited = isFavorited(book.key);
  const coverId = book.coverId || book.cover_id;

  async function handleFav(e) {
    e.stopPropagation();
    if (favorited) {
      await removeFavorite(book.key);
      onToast && onToast('Removed from favorites');
    } else {
      await addFavorite(book);
      onToast && onToast('Saved ♥');
    }
  }

  return (
    <div className="book-card" onClick={() => onClick(book)}>
      <div className="book-cover-wrapper">
        {coverId ? (
          <img
            className="book-cover-img"
            src={`https://covers.openlibrary.org/b/id/${coverId}-M.jpg`}
            alt={book.title}
            onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
          />
        ) : null}
        <div className="book-cover-fallback" style={{ display: coverId ? 'none' : 'flex' }}>
          <span className="fallback-title">{book.title}</span>
        </div>
        <button className={`fav-btn ${favorited ? 'saved' : ''}`} onClick={handleFav}>
          {favorited ? '♥' : '♡'}
        </button>
      </div>
      <div className="book-title">{book.title}</div>
      <div className="book-author">{book.author}</div>
      {book.year && <div className="book-year">{book.year}</div>}
    </div>
  );
}