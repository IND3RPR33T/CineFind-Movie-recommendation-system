import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

// Your backend API is running on port 5001
const API_URL = 'http://localhost:5001/api';

function ItemList() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // 1. Add page state
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    // 2. Fetch items based on the 'page' state
    async function fetchItems() {
      try {
        setLoading(true);
        // 3. Use the 'page' state in the API call
        const response = await axios.get(`${API_URL}/items?page=${page}&limit=20`);
        
        setItems(response.data.data); // The movies
        setTotalPages(response.data.pagination.totalPages); // Get total pages
        setError(null);
      } catch (err) {
        console.error("Error fetching items:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchItems();
  }, [page]); // 4. Re-run this effect *whenever 'page' changes*

  // 5. Handler functions for the buttons
  const handleNext = () => {
    if (page < totalPages) {
      setPage(page + 1); // Go to the next page
    }
  };

  const handlePrev = () => {
    if (page > 1) {
      setPage(page - 1); // Go to the previous page
    }
  };

  if (error) return <p>Error loading movies: {error}</p>;

  return (
    <div className="item-list-container">
      {/* 6. Make the title dynamic */}
      <h2>All Movies (Page {page} of {totalPages})</h2>

      {/* 7. Add Pagination Buttons */}
      <div className="pagination-controls">
        <button onClick={handlePrev} disabled={page <= 1 || loading}>
          ← Previous
        </button>
        <span>Page {page}</span>
        <button onClick={handleNext} disabled={page >= totalPages || loading}>
          Next →
        </button>
      </div>

      {/* 8. Show a loading bar or the grid */}
      {loading ? (
        <p>Loading movies...</p>
      ) : (
        <div className="item-grid">
        {items.filter(item => item.imageUrl).map(item => (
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

export default ItemList;