import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { searchVideos, getMockVideos } from '../services/api';

const styles = `
  .search-page {
    min-height: 100vh;
    background: var(--bg-void);
  }

  .search-nav {
    position: sticky;
    top: 0;
    z-index: 100;
    display: flex;
    align-items: center;
    gap: 20px;
    padding: 14px 32px;
    background: rgba(7, 7, 13, 0.85);
    border-bottom: 1px solid var(--border);
    backdrop-filter: blur(20px);
  }

  .nav-logo {
    font-family: var(--font-display);
    font-size: 20px;
    font-weight: 800;
    color: var(--accent-primary);
    letter-spacing: -0.5px;
    white-space: nowrap;
    text-decoration: none;
  }

  .nav-logo span { color: var(--accent-green); }

  .search-bar-wrap {
    flex: 1;
    max-width: 600px;
    position: relative;
  }

  .search-bar-wrap input {
    width: 100%;
    padding: 10px 50px 10px 18px;
    background: rgba(255,255,255,0.04);
    border: 1.5px solid var(--border);
    border-radius: 100px;
    color: var(--text-primary);
    font-size: 15px;
    font-family: var(--font-body);
    transition: all 0.2s;
  }

  .search-bar-wrap input:focus {
    outline: none;
    border-color: var(--accent-primary);
    box-shadow: var(--glow);
    background: rgba(108, 99, 255, 0.05);
  }

  .search-bar-wrap button {
    position: absolute;
    right: 8px;
    top: 50%;
    transform: translateY(-50%);
    width: 32px; height: 32px;
    background: var(--accent-primary);
    border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    font-size: 14px;
    transition: all 0.2s;
    cursor: pointer;
  }

  .search-bar-wrap button:hover {
    background: var(--accent-glow);
    box-shadow: var(--glow);
  }

  .search-content {
    max-width: 1400px;
    margin: 0 auto;
    padding: 32px 32px 60px;
  }

  .search-header {
    margin-bottom: 24px;
    animation: fadeIn 0.4s ease;
  }

  .search-header h2 {
    font-family: var(--font-display);
    font-size: 22px;
    font-weight: 700;
    color: var(--text-primary);
    margin-bottom: 4px;
  }

  .search-header p {
    font-size: 13px;
    color: var(--text-muted);
    font-family: var(--font-mono);
  }

  .video-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 20px;
  }

  .video-card {
    background: var(--bg-surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    overflow: hidden;
    cursor: pointer;
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    text-decoration: none;
    display: block;
    animation: fadeIn 0.4s ease forwards;
  }

  .video-card:hover {
    transform: translateY(-4px);
    border-color: var(--border-strong);
    box-shadow: 0 12px 40px rgba(108, 99, 255, 0.2), var(--glow);
    background: var(--bg-raised);
  }

  .video-thumb {
    position: relative;
    width: 100%;
    aspect-ratio: 16/9;
    overflow: hidden;
    background: var(--bg-deep);
  }

  .video-thumb img {
    width: 100%; height: 100%;
    object-fit: cover;
    transition: transform 0.4s ease;
  }

  .video-card:hover .video-thumb img {
    transform: scale(1.05);
  }

  .play-overlay {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(0, 0, 0, 0.4);
    opacity: 0;
    transition: opacity 0.25s;
  }

  .video-card:hover .play-overlay { opacity: 1; }

  .play-btn {
    width: 50px; height: 50px;
    background: var(--accent-primary);
    border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    font-size: 18px;
    box-shadow: var(--glow-strong);
    transform: scale(0.8);
    transition: transform 0.2s;
  }

  .video-card:hover .play-btn { transform: scale(1); }

  .video-info {
    padding: 14px;
  }

  .video-info h3 {
    font-family: var(--font-body);
    font-size: 14px;
    font-weight: 500;
    color: var(--text-primary);
    line-height: 1.4;
    margin-bottom: 8px;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .video-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 12px;
    color: var(--text-muted);
    font-family: var(--font-mono);
  }

  .channel-name {
    color: var(--accent-primary);
    font-size: 11px;
  }

  .loading-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 20px;
  }

  .skeleton-card {
    background: var(--bg-surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    overflow: hidden;
  }

  .skeleton-thumb {
    aspect-ratio: 16/9;
    background: linear-gradient(90deg, var(--bg-surface) 25%, var(--bg-raised) 50%, var(--bg-surface) 75%);
    background-size: 200% 100%;
    animation: shimmer 1.5s infinite;
  }

  @keyframes shimmer {
    0% { background-position: 200% 0; }
    100% { background-position: -200% 0; }
  }

  .skeleton-info { padding: 14px; }
  .skeleton-line {
    height: 12px;
    border-radius: 6px;
    background: var(--bg-raised);
    margin-bottom: 8px;
  }

  .load-more {
    display: flex;
    justify-content: center;
    margin-top: 40px;
  }

  .load-more button {
    padding: 12px 32px;
    background: transparent;
    border: 1.5px solid var(--border-strong);
    border-radius: 100px;
    color: var(--text-secondary);
    font-family: var(--font-mono);
    font-size: 13px;
    letter-spacing: 1px;
    cursor: pointer;
    transition: all 0.2s;
  }

  .load-more button:hover {
    background: rgba(108, 99, 255, 0.1);
    color: var(--text-primary);
    border-color: var(--accent-primary);
  }

  .error-state {
    text-align: center;
    padding: 60px 20px;
    color: var(--text-secondary);
  }

  .error-state h3 { font-family: var(--font-display); font-size: 20px; margin-bottom: 8px; }
  .error-state p { font-size: 14px; color: var(--text-muted); }

  .demo-banner {
    background: rgba(255, 179, 71, 0.08);
    border: 1px solid rgba(255, 179, 71, 0.25);
    border-radius: var(--radius-md);
    padding: 12px 16px;
    margin-bottom: 24px;
    font-size: 13px;
    color: var(--accent-amber);
    display: flex;
    align-items: center;
    gap: 10px;
  }
`;

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const query = searchParams.get('q') || '';
  const [searchInput, setSearchInput] = useState(query);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isMock, setIsMock] = useState(false);
  const [nextPageToken, setNextPageToken] = useState('');

  const fetchVideos = useCallback(async (q, pageToken = '') => {
    if (!q) return;
    setLoading(true);
    setError('');
    try {
      const res = await searchVideos(q, pageToken);
      if (pageToken) {
        setVideos(prev => [...prev, ...res.data.videos]);
      } else {
        setVideos(res.data.videos);
        setIsMock(false);
      }
      setNextPageToken(res.data.nextPageToken || '');
    } catch (err) {
      if (err.response?.data?.mock) {
        setVideos(getMockVideos(q));
        setIsMock(true);
      } else {
        setError(err.response?.data?.error || 'Search failed');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (query) {
      setSearchInput(query);
      setVideos([]);
      fetchVideos(query);
    }
  }, [query, fetchVideos]);

  const handleSearch = () => {
    if (searchInput.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchInput.trim())}`);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const now = new Date();
    const diff = Math.floor((now - d) / (1000 * 60 * 60 * 24));
    if (diff < 1) return 'Today';
    if (diff < 7) return `${diff}d ago`;
    if (diff < 30) return `${Math.floor(diff/7)}w ago`;
    if (diff < 365) return `${Math.floor(diff/30)}mo ago`;
    return `${Math.floor(diff/365)}y ago`;
  };

  return (
    <div className="search-page">
      <style>{styles}</style>

      <nav className="search-nav">
        <Link to="/" className="nav-logo">
          D<span>S</span>P
        </Link>
        <div className="search-bar-wrap">
          <input
            type="text"
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
            placeholder="Search videos..."
          />
          <button onClick={handleSearch}>→</button>
        </div>
      </nav>

      <div className="search-content">
        {isMock && (
          <div className="demo-banner">
            ⚠️ Demo mode — Add your YouTube API key to <code>server/.env</code> to get real results
          </div>
        )}

        {query && !loading && (
          <div className="search-header">
            <h2>Results for "{query}"</h2>
            <p>{videos.length} videos found · Click any to enter focus mode</p>
          </div>
        )}

        {loading && videos.length === 0 ? (
          <div className="loading-grid">
            {Array.from({ length: 8 }).map((_, i) => (
              <div className="skeleton-card" key={i}>
                <div className="skeleton-thumb" />
                <div className="skeleton-info">
                  <div className="skeleton-line" style={{ width: '90%' }} />
                  <div className="skeleton-line" style={{ width: '70%' }} />
                  <div className="skeleton-line" style={{ width: '40%' }} />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="error-state">
            <h3>⚠️ Search Failed</h3>
            <p>{error}</p>
          </div>
        ) : (
          <>
            <div className="video-grid">
              {videos.map((video, i) => (
                <Link
                  key={video.id + i}
                  to={`/watch/${video.id}?title=${encodeURIComponent(video.title)}`}
                  className="video-card"
                  style={{ animationDelay: `${(i % 8) * 0.05}s` }}
                >
                  <div className="video-thumb">
                    <img
                      src={video.thumbnail || `https://img.youtube.com/vi/${video.id}/mqdefault.jpg`}
                      alt={video.title}
                      loading="lazy"
                    />
                    <div className="play-overlay">
                      <div className="play-btn">▶</div>
                    </div>
                  </div>
                  <div className="video-info">
                    <h3>{video.title}</h3>
                    <div className="video-meta">
                      <span className="channel-name">{video.channelTitle}</span>
                      <span>{formatDate(video.publishedAt)}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {nextPageToken && !isMock && (
              <div className="load-more">
                <button
                  onClick={() => fetchVideos(query, nextPageToken)}
                  disabled={loading}
                >
                  {loading ? 'Loading...' : 'Load More Videos'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
