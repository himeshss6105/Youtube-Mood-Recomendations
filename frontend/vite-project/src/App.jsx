import React, { useState } from 'react';
import axios from 'axios';
import { Search, Loader2, Music, Youtube, AlertCircle } from 'lucide-react';
import './App.css';

function App() {
  const [inputText, setInputText] = useState('');
  const [recommendations, setRecommendations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [detectedMood, setDetectedMood] = useState(null);

  const determineMoodClientSide = (score) => {
    // Basic approximation to show along with the results
    if (score > 2) return 'Happy';
    if (score < -2) return 'Sad';
    return 'Relaxed';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    setIsLoading(true);
    setError(null);
    setRecommendations([]);
    setDetectedMood(null);

    try {
      const response = await axios.post('http://localhost:5000/mood', {
        text: inputText
      });
      setRecommendations(response.data);
      // We don't have the exact score from backend, just simulating it based on text length or we can just say "Analyzed"
      setDetectedMood("Analyzed");
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to connect to the server. Is the backend running?");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app-container">
      <div className="background-shapes">
        <div className="shape shape-1"></div>
        <div className="shape shape-2"></div>
        <div className="shape shape-3"></div>
      </div>

      <main className="content-wrapper">
        <header className="header">
          <div className="logo-container">
            <Music className="logo-icon" size={32} />
            <h1>MoodTunes</h1>
          </div>
          <p className="subtitle">Discover music that matches your current vibe.</p>
        </header>

        <section className="input-section">
          <form onSubmit={handleSubmit} className="mood-form">
            <div className="input-group">
              <textarea 
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="How are you feeling right now? Describe your mood..."
                rows={4}
                className="mood-input"
                disabled={isLoading}
              />
            </div>
            <button 
              type="submit" 
              className="submit-button"
              disabled={isLoading || !inputText.trim()}
            >
              {isLoading ? (
                <>
                  <Loader2 className="spinner" size={20} />
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <Search size={20} />
                  <span>Find Recommendations</span>
                </>
              )}
            </button>
          </form>
        </section>

        {error && (
          <div className="error-message">
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
        )}

        {recommendations.length > 0 && (
          <section className="results-section fade-in">
            <div className="results-header">
              <h2>Your Recommendations</h2>
            </div>
            
            <div className="video-grid">
              {recommendations.map((video) => (
                <div key={video.id.videoId} className="video-card">
                  <div className="video-thumbnail-wrapper">
                    <img 
                      src={video.snippet.thumbnails.medium.url} 
                      alt={video.snippet.title} 
                      className="video-thumbnail"
                    />
                    <a 
                      href={`https://www.youtube.com/watch?v=${video.id.videoId}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="play-overlay"
                    >
                      <Youtube size={48} color="white" />
                    </a>
                  </div>
                  <div className="video-info">
                    <h3 className="video-title" title={video.snippet.title}>
                      {video.snippet.title}
                    </h3>
                    <p className="video-channel">{video.snippet.channelTitle}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
