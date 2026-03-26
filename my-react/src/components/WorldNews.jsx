import React, { useEffect, useState } from "react";
import axios from "axios";

const API = "http://127.0.0.1:8001";

function WorldNews({ isDarkMode = true }) {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isTransitioned, setIsTransitioned] = useState(false);

  useEffect(() => {
    fetchWorldNews();
    // Refresh news every 5 minutes
    const interval = setInterval(fetchWorldNews, 300000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const simulationSection = document.querySelector('.dashboard, .simulation');
      if (simulationSection) {
        const rect = simulationSection.getBoundingClientRect();
        const isVisible = rect.top <= window.innerHeight * 0.3;

        console.log('Scroll detection:', { isVisible, isTransitioned, rectTop: rect.top, threshold: window.innerHeight * 0.3 });

        if (isVisible && !isTransitioned) {
          console.log('Activating theme transition');
          setIsTransitioned(true);
          // Add transition class to body or container
          document.body.classList.add('theme-transition-active');
        } else if (!isVisible && isTransitioned) {
          console.log('Deactivating theme transition');
          setIsTransitioned(false);
          document.body.classList.remove('theme-transition-active');
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Check initial state

    return () => window.removeEventListener('scroll', handleScroll);
  }, [isTransitioned]);

  const fetchWorldNews = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/world-news`);
      setNews(response.data);
      setError(null);
    } catch (err) {
      console.error("Error fetching world news:", err);
      setError("Failed to load news. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const getImpactIcon = (impactType) => {
    switch (impactType) {
      case "energy": return "⛽";
      case "agriculture": return "🌾";
      case "geopolitical": return "⚔️";
      case "trade": return "🚢";
      default: return "📰";
    }
  };

  const getImpactColor = (impactType) => {
    // Modern red-based color scheme
    switch (impactType) {
      case "energy": return "#dc2626"; // Red-600
      case "agriculture": return "#ea580c"; // Orange-600
      case "geopolitical": return "#b91c1c"; // Red-700
      case "trade": return "#991b1b"; // Red-800
      default: return "#7f1d1d"; // Red-900
    }
  };

  const formatDate = (dateString) => {
    try {
      if (!dateString || dateString.trim() === "") {
        return "Recently";
      }

      // Handle already formatted dates (e.g., "2024-03-25 10:30")
      if (dateString.includes(" ") && !dateString.includes("T")) {
        return dateString; // Already formatted by backend
      }

      // Handle ISO format dates
      const date = new Date(dateString);
      
      // Check if date is valid
      if (isNaN(date.getTime())) {
        return "Recently";
      }

      const now = new Date();
      const diffMs = now - date;
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      const diffDays = Math.floor(diffHours / 24);

      if (diffHours < 1) return "Just now";
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffDays < 7) return `${diffDays}d ago`;
      return date.toLocaleDateString();
    } catch {
      return "Recent";
    }
  };

  return (
    <div className="world-news-container">
      {/* Breaking News Banner */}
      <div className="breaking-news-banner">
        <div className="breaking-label">
          <span className="live-dot"></span>
          BREAKING NEWS
        </div>
        <h1 className="main-headline">🌍 Global Market Impact News</h1>
        <p className="banner-subtitle">Real-time updates on events affecting world markets and supply chains</p>
      </div>

      {/* News Header with Controls */}
      <div className="news-controls">
        <div className="section-info">
          <h2 className="section-title">Latest Market News</h2>
          <p className="section-description">Breaking stories that impact global trade and commodities</p>
        </div>
        <div className="control-buttons">
          <button onClick={fetchWorldNews} className="refresh-button" disabled={loading}>
            {loading ? (
              <>
                <div className="loading-spinner-small"></div>
                Loading...
              </>
            ) : (
              <>
                <span className="refresh-icon">🔄</span>
                Refresh
              </>
            )}
          </button>
          <div className="last-updated">
            <span className="update-text">Last updated: {new Date().toLocaleTimeString()}</span>
          </div>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="error-banner">
          <div className="error-content">
            <span className="error-icon">⚠️</span>
            <div className="error-text">
              <h3>Unable to Load News</h3>
              <p>{error}</p>
            </div>
            <button onClick={fetchWorldNews} className="retry-button">
              Try Again
            </button>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && !error && (
        <div className="loading-section">
          <div className="loading-content">
            <div className="loading-spinner"></div>
            <h3>Fetching Latest News...</h3>
            <p>Please wait while we load the most recent market updates</p>
          </div>
        </div>
      )}

      {/* News Grid */}
      {!loading && !error && (
        <div className="news-content">
          {news.length > 0 ? (
            <div className="news-grid">
              {news.map((item, index) => (
                <article key={index} className="news-article">
                  {/* Article Header */}
                  <header className="article-header">
                    <div className="article-meta">
                      <span
                        className="impact-category"
                        style={{ backgroundColor: getImpactColor(item.impact_type) }}
                      >
                        <span className="category-icon">{getImpactIcon(item.impact_type)}</span>
                        <span className="category-text">{item.impact_type.toUpperCase()}</span>
                      </span>
                      <time className="article-time">{formatDate(item.publishedAt)}</time>
                    </div>
                    <h3 className="article-title">{item.title}</h3>
                  </header>

                  {/* Article Content */}
                  <div className="article-content">
                    {item.description && (
                      <p className="article-excerpt">{item.description}</p>
                    )}
                  </div>

                  {/* Article Footer */}
                  <footer className="article-footer">
                    <div className="article-source">
                      <span className="source-label">Source:</span>
                      <span className="source-name">{item.source}</span>
                    </div>
                    {item.url && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="read-more-link"
                      >
                        Read Full Story →
                      </a>
                    )}
                  </footer>
                </article>
              ))}
            </div>
          ) : (
            <div className="no-news-state">
              <div className="no-news-content">
                <div className="no-news-icon">📰</div>
                <h3>No Market News Available</h3>
                <p>We're currently monitoring global events. Check back soon for updates on market-impacting news.</p>
                <button onClick={fetchWorldNews} className="check-again-button">
                  Check for Updates
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default WorldNews;