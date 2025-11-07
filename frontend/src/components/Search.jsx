// src/components/Search.jsx
import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';

// Small debounce hook
function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

/**
 * Props:
 * - onSelect(item): callback when a suggestion is selected (movie/tv/person)
 * - placeholder: string
 * - apiKey: TMDB API key (or omit and rely on env)
 * - minChars: minimum characters before fetching (default 2)
 * - limit: max suggestions to display (default 8)
 * - className: wrapper class
 */
export default function Search({
  onSelect,
  placeholder = 'Search movies, shows, people…',
  apiKey = import.meta?.env?.VITE_TMDB_API_KEY || process.env.REACT_APP_TMDB_API_KEY,
  minChars = 2,
  limit = 8,
  className = '',
}) {
  const [query, setQuery] = useState('');
  const debounced = useDebounce(query, 400);
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const controllerRef = useRef(null);
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);

  const canSearch = debounced.trim().length >= minChars;

  const fetchUrl = useMemo(() => {
    const base = 'https://api.themoviedb.org/3/search/multi';
    const params = new URLSearchParams({
      api_key: apiKey || '',
      query: debounced.trim(),
      include_adult: 'false',
      language: 'en-US',
      page: '1',
    });
    return `${base}?${params.toString()}`;
  }, [debounced, apiKey]);

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
        setActiveIndex(-1);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch suggestions
  useEffect(() => {
    if (!apiKey) {
      setResults([]);
      setOpen(false);
      return;
    }
    if (!canSearch) {
      setResults([]);
      setOpen(false);
      return;
    }

    if (controllerRef.current) controllerRef.current.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    let active = true;
    setLoading(true);

    (async () => {
      try {
        const res = await fetch(fetchUrl, { signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();

        // Normalize items (movie|tv|person)
        const items = Array.isArray(json.results) ? json.results : [];
        const norm = items
          .filter(Boolean)
          .map((it) => {
            const type = it.media_type; // 'movie', 'tv', 'person'
            const id = `${type}_${it.id}`;
            const title =
              type === 'movie'
                ? it.title
                : type === 'tv'
                ? it.name
                : it.name || '';
            const subtitle =
              type === 'movie'
                ? (it.release_date || '').slice(0, 4)
                : type === 'tv'
                ? (it.first_air_date || '').slice(0, 4)
                : 'Person';
            return {
              id,
              type,
              raw: it,
              title: title || '',
              subtitle,
              posterPath:
                it.poster_path || it.profile_path || null,
            };
          })
          .filter((it) => it.title)
          .slice(0, limit);

        if (active) {
          setResults(norm);
          setOpen(norm.length > 0);
          setActiveIndex(norm.length ? 0 : -1);
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          // Optionally surface error state
          if (active) {
            setResults([]);
            setOpen(false);
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
      controller.abort();
    };
  }, [fetchUrl, canSearch, apiKey, limit]);

  const onChange = useCallback((e) => {
    setQuery(e.target.value);
    setOpen(true);
  }, []);

  const handleSelect = useCallback(
    (item) => {
      setQuery(item.title);
      setOpen(false);
      setActiveIndex(-1);
      if (onSelect) onSelect(item);
    },
    [onSelect]
  );

  const onKeyDown = useCallback(
    (e) => {
      if (!open || results.length === 0) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => (i + 1) % results.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) => (i - 1 + results.length) % results.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (activeIndex >= 0 && activeIndex < results.length) {
          handleSelect(results[activeIndex]);
        }
      } else if (e.key === 'Escape') {
        setOpen(false);
        setActiveIndex(-1);
      }
    },
    [open, results, activeIndex, handleSelect]
  );

  // Simple thumbnail URL builder
  const imgUrl = useCallback((path) => {
    if (!path) return null;
    // TMDB image base; adjust size to your needs (w92, w154, w185, w342, etc.)
    return `https://image.tmdb.org/t/p/w92${path}`;
  }, []);

  return (
    <div
      ref={wrapperRef}
      className={className}
      style={{ position: 'relative', maxWidth: 480, width: '100%' }}
    >
      <input
        ref={inputRef}
        type="text"
        value={query}
        onChange={onChange}
        onFocus={() => results.length && setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls="search-suggestions"
        aria-activedescendant={
          activeIndex >= 0 && results[activeIndex]
            ? `option-${results[activeIndex].id}`
            : undefined
        }
        style={{
          width: '100%',
          padding: '12px 14px',
          borderRadius: 8,
          border: '1px solid #333',
          background: '#111',
          color: '#eee',
          outline: 'none',
        }}
      />

      {/* Suggestions dropdown */}
      {open && (
        <div
          id="search-suggestions"
          role="listbox"
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            marginTop: 6,
            background: '#0b0b0b',
            border: '1px solid #222',
            borderRadius: 8,
            boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
            zIndex: 50,
            overflow: 'hidden',
          }}
        >
          {loading && (
            <div
              style={{
                padding: '10px 12px',
                color: '#aaa',
                fontSize: 14,
              }}
            >
              Searching…
            </div>
          )}

          {!loading && results.length === 0 && (
            <div
              style={{
                padding: '10px 12px',
                color: '#aaa',
                fontSize: 14,
              }}
            >
              No results
            </div>
          )}

          {!loading &&
            results.map((item, idx) => {
              const isActive = idx === activeIndex;
              const thumb = imgUrl(item.posterPath);
              return (
                <div
                  key={item.id}
                  id={`option-${item.id}`}
                  role="option"
                  aria-selected={isActive}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseDown={(e) => {
                    // prevent input blur before click handler
                    e.preventDefault();
                    handleSelect(item);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 12px',
                    background: isActive ? '#1a1a1a' : 'transparent',
                    cursor: 'pointer',
                  }}
                >
                  {thumb ? (
                    <img
                      alt=""
                      src={thumb}
                      width={36}
                      height={54}
                      style={{ borderRadius: 4, objectFit: 'cover' }}
                    />
                  ) : (
                    <div
                      style={{
                        width: 36,
                        height: 54,
                        borderRadius: 4,
                        background: '#222',
                      }}
                    />
                  )}
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        color: '#f5f5f5',
                        fontSize: 14,
                        lineHeight: 1.25,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        maxWidth: '100%',
                      }}
                    >
                      {item.title}
                    </div>
                    <div style={{ color: '#9aa0a6', fontSize: 12 }}>
                      {item.type.toUpperCase()}
                      {item.subtitle ? ` • ${item.subtitle}` : ''}
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      )}
    </div>
  );
}
