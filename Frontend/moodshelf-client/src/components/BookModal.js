import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useFavorites } from '../context/FavoritesContext';

export default function BookModal({ book, onClose, onToast }) {
  const [details, setDetails] = useState(null);
  const { isFavorited, addFavorite, removeFavorite } = useFavorites();
  const favorited = isFavorited(book.key);
  const coverId = book.coverId || book.cover_id;

  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  useEffect(() => {
    axios.get('/api/books/detail', { params: { key: book.key } })
      .then(res => setDetails(res.data))
      .catch(() => {});
  }, [book.key]);

  async function handleFav() {
    if (favorited) {
      await removeFavorite(book.key);
      onToast && onToast('Removed from favorites');
    } else {
      await addFavorite(book);
      onToast && onToast('Saved ♥');
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>
        <div className="modal-inner">
          <div className="modal-cover">
            {coverId
              ? <img src={`https://covers.openlibrary.org/b/id/${coverId}-M.jpg`} alt={book.title} />
              : <div className="book-cover-fallback" style={{ display: 'flex', height: '100%' }}>
                  <span className="fallback-title">{book.title}</span>
                </div>
            }
          </div>
          <div className="modal-info">
            <div className="modal-title">{book.title}</div>
            <div className="modal-author">by {book.author || 'Unknown'}</div>
            {details?.description
              ? <p className="modal-description">{details.description}</p>
              : <p style={{ fontSize: '0.8rem', color: 'var(--muted)', fontStyle: 'italic' }}>
                  {details === null ? 'Loading...' : 'No description available.'}
                </p>
            }
            {details?.subjects?.length > 0 && (
              <div className="modal-subjects">
                {details.subjects.map((s, i) => <span key={i} className="subject-tag">{s}</span>)}
              </div>
            )}
            <button className={`modal-fav-btn ${favorited ? 'saved' : ''}`} onClick={handleFav}>
              {favorited ? '♥ Saved to favorites' : '♡ Save to favorites'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}