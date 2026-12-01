import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function SearchBar({ initialValue = '', onSearchSubmit }) {
  const [query, setQuery] = useState(initialValue);
  const navigate = useNavigate();

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = query.trim();
    if (onSearchSubmit) {
      onSearchSubmit(trimmed);
      return;
    }
    navigate(trimmed ? `/products?search=${encodeURIComponent(trimmed)}` : '/products');
  }

  return (
    <form className="search-bar" onSubmit={handleSubmit} role="search">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search gold, silver..."
        aria-label="Search jewellery"
      />
      <button type="submit">Search</button>
    </form>
  );
}

export default SearchBar;
