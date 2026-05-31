import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FavoritesProvider } from './context/FavoritesContext';
import { useToast } from './hooks/useToast';
import HomePage from './pages/HomePage';
import FavoritesPage from './pages/FavoritesPage';
import HistoryPage from './pages/HistoryPage';

export default function App() {
  const [page, setPage] = useState('home');
  const [moods, setMoods] = useState([]);
  const { toast, showToast } = useToast();

  useEffect(() => {
    axios.get('/api/moods').then(res => setMoods(res.data)).catch(() => {});
  }, []);

  return (
    <FavoritesProvider>
      <div className="app">
        <header className="header">
          <div className="header-logo">
            <h1>📖 MoodShelf</h1>
            <p>find books that match your mood</p>
          </div>
          <nav className="header-nav">
            <button className={`nav-btn ${page === 'home' ? 'active' : ''}`} onClick={() => setPage('home')}>Discover</button>
            <button className={`nav-btn ${page === 'favorites' ? 'active' : ''}`} onClick={() => setPage('favorites')}>Saved</button>
            <button className={`nav-btn ${page === 'history' ? 'active' : ''}`} onClick={() => setPage('history')}>History</button>
          </nav>
        </header>
        <main>
          {page === 'home' && <HomePage moods={moods} onToast={showToast} />}
          {page === 'favorites' && <FavoritesPage onToast={showToast} />}
          {page === 'history' && <HistoryPage />}
        </main>
      </div>
      {toast && <div className="toast">{toast}</div>}
    </FavoritesProvider>
  );
}