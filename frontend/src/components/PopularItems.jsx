import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom'; // 1. Import Link

// Your backend API
const API_URL = 'http://localhost:5001/api';

function PopularItems() {
  const [popular, setPopular] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Fetch the 10 most popular items
    async function fetchPopular() {
      try {
        setLoading(true);
        const response = await axios.get(`${API_URL}/items/popular`);
        setPopular(response.data); // This endpoint also returns a direct array
        setError(null);
      } catch (err) {
        console.error("Error fetching popular items:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchPopular();
  }, []); // The empty array [] means this runs once

  if (loading) return <p>Loading most popular items...</p>;
  if (error) return <p>Error loading popular items: {error}</p>;

  return (
    <div className="popular-items-container">
      <h2>Top 10 Popular Items (Fallback)</h2>
      <div className="item-grid">
        {/* Here is the fix: 
          Chain .filter() *before* .map()
        */}
        {popular.filter(item => item.imageUrl).map(item => (
          // 2. Wrap the card in a Link
          <Link to={`/item/${item.itemId}`} key={item.itemId} className="item-link">
            <div className="item-card item-card-pop">
              
              {/* 3. Add the image tag */}
              {item.imageUrl && (
                <img src={item.imageUrl} alt={item.title} className="item-poster" />
              )}
              
              {/* 4. Wrap the text content for padding */}
              <div className="item-card-content">
                <h4>{item.title}</h4>
                <small>({item.ratingCount} ratings)</small>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default PopularItems;