import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function HistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/history')
      .then(res => { setHistory(res.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  function formatDate(d) {
    return new Date(d).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  }

  if (loading) return (
    <div className="loading-state">
      <div className="loading-dots"><span /><span /><span /></div>
    </div>
  );

  return (
    <div>
      <h2 className="section-title">Recent searches</h2>
      {history.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">🕰️</span>
          <p>No searches yet. Pick a mood to get started.</p>
        </div>
      ) : (
        <div className="history-list">
          {history.map(item => (
            <div key={item.id} className="history-item">
              <div className="history-left">
                <span>🔍</span>
                <span className="history-mood">{item.mood}</span>
                {item.genre && <span className="history-genre">· {item.genre}</span>}
                <span className="history-count">{item.result_count} books</span>
              </div>
              <span className="history-date">{formatDate(item.searched_at)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}