// src/pages/SearchPage.jsx

import React, { useState, useEffect } from 'react';
// === ADDED useNavigate ===
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

// === ADDED: Import your CSS file ===
// Make sure this path is correct based on your folder structure
import '../components/Search.css'; 

const API_URL = 'http://localhost:5001/api';

// === ADDED: The SearchForm component is now defined inside this file ===
function SearchForm() {
  // Get 'q' from URL to pre-fill the input
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      // Navigate to this same page, but with the new search query
      navigate(`/search?q=${query.trim()}`);
    }
  };

  return (
    // We add some padding so it's not stuck to the nav
    <div style={{ padding: '0 20px 20px 20px', display: 'flex', justifyContent: 'center', zIndex: 10 }}>
      <form onSubmit={handleSubmit} className="search-form">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for a movie..."
          className="search-input"
        />
        <button type="submit" className="search-button">
          Search
        </button>
      </form>
    </div>
  );
}


// This is your original SearchPage component
function SearchPage() {
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // 1. Get the search parameters from the URL
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q'); // Gets the value of "q"

  useEffect(() => {
    // 2. Run this effect whenever the query 'q' changes
    if (!query) { // If there is no query, don't search
      setSearchResults([]);
      setLoading(false);
      return;
    }

    async function fetchSearch() {
      try {
        setLoading(true);
        // 3. Call your new backend search endpoint
        const response = await axios.get(`${API_URL}/search?q=${query}`);
        setSearchResults(response.data);
        setError(null);
      } catch (err) {
        console.error("Error fetching search results:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchSearch();
  }, [query]); // Dependency array ensures this runs when 'query' changes

  return (
    <div className="search-results-container">
      {/* === ADDED: Render the SearchForm at the top of the page === */}
      <SearchForm />

      {/* 4. Display the results */}
      {/* === MODIFIED: Only show this heading if a search was performed === */}
      {query && <h2>Search Results for: "{query}"</h2>}

      {loading && <p>Searching...</p>}
      {error && <p>Error: {error}</p>}
      
      {/* === MODIFIED: Only show "no results" if a search was performed === */}
      {!loading && !error && query && searchResults.length === 0 && (
        <p>No movies found matching your search.</p>
      )}

      {!loading && !error && searchResults.length > 0 && (
        <div className="item-grid">
          {searchResults.map(item => (
            <Link to={`/item/${item.itemId}`} key={item.itemId} className="item-link">
              <div className="item-card">
                {item.imageUrl && (
                  <img src={item.imageUrl} alt={item.title} className="item-poster" />
                )}
                <div className="item-card-content">
                  <h4>{item.title}</h4>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default SearchPage;