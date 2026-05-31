import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    axios.get('/api/favorites')
      .then(res => setFavorites(res.data))
      .catch(err => console.error('favorites load failed:', err.message));
  }, []);

  async function addFavorite(book) {
    try {
      await axios.post('/api/favorites', {
        bookKey: book.key, title: book.title, author: book.author,
        coverId: book.coverId, firstPublishYear: book.year, mood: book.mood,
      });
      setFavorites(prev => [...prev, { book_key: book.key, ...book }]);
    } catch (err) {
      console.error('save failed:', err.message);
    }
  }

  async function removeFavorite(bookKey) {
    try {
      await axios.delete(`/api/favorites/${encodeURIComponent(bookKey)}`);
      setFavorites(prev => prev.filter(f => f.book_key !== bookKey));
    } catch (err) {
      console.error('remove failed:', err.message);
    }
  }

  function isFavorited(bookKey) {
    return favorites.some(f => f.book_key === bookKey);
  }

  return (
    <FavoritesContext.Provider value={{ favorites, addFavorite, removeFavorite, isFavorited }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  return useContext(FavoritesContext);
}