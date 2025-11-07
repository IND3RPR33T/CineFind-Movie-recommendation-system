// src/pages/ItemDetailPage.jsx

import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

const API_URL = 'http://localhost:5001/api';

function ItemDetailPage() {
  // 1. Get the 'itemId' from the URL
  const { itemId } = useParams(); 
  
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // 2. Fetch data for this specific item
    async function fetchItem() {
      try {
        setLoading(true);
        const response = await axios.get(`${API_URL}/item/${itemId}`);
        setItem(response.data);
        setError(null);
      } catch (err) {
        console.error("Error fetching item:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchItem();
  }, [itemId]); // Re-run this effect if the itemId changes

  // 3. Render the page
  if (loading) return <p>Loading movie details...</p>;
  if (error) return <p>Error loading movie: {error}</p>;
  if (!item) return <p>Movie not found.</p>;

  return (
    <div className="item-detail-container">
      <Link to="/browse">← Back to Browse</Link>
      <h1>{item.title}</h1>
      <p>This is the detail page for Movie ID: {item.itemId}</p>
      
      {/* TODO: In the future, you could add more details here, 
        like a movie poster, description, genres, etc. 
        if you added them to your database schema.
      */}
    </div>
  );
}

export default ItemDetailPage;