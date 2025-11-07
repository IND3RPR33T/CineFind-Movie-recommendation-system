import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom'; // 1. Import Link

// Your backend API
const API_URL = 'http://localhost:5001/api';

// As per the plan, we'll hardcode a user ID for the demo
const DEMO_USER_ID = 5;

function Recommendations() {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Fetch the AI-powered recommendations
    async function fetchRecommendations() {
      try {
        setLoading(true);
        const response = await axios.get(`${API_URL}/recommendations/${DEMO_USER_ID}`);
        setRecommendations(response.data); // This endpoint returns a direct array
        setError(null);
      } catch (err) {
        console.error("Error fetching recommendations:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchRecommendations();
  }, []); // The empty array [] means this runs once

  if (loading) return <p>Loading recommendations for User {DEMO_USER_ID}...</p>;
  if (error) return <p>Error loading recommendations: {error}</p>;

  return (
    <div className="recommendations-container">
      <h2>Your Top 10 AI Recommendations (For User 5)</h2>
      <div className="item-grid">
        {/* Here is the fix: 
          Chain .filter() *before* .map()
        */}
        {recommendations.filter(item => item.imageUrl).map(item => (
          // 2. Wrap the card in a Link
          <Link to={`/item/${item.itemId}`} key={item.itemId} className="item-link">
            <div className="item-card item-card-rec">
              
              {/* 3. Add the image tag */}
              {item.imageUrl && (
                <img src={item.imageUrl} alt={item.title} className="item-poster" />
              )}
              
              {/* 4. Wrap the text content for padding */}
              <div className="item-card-content">
                <h4>{item.title}</h4>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default Recommendations;