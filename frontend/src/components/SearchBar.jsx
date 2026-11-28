import React, { useState, useEffect } from 'react';
import { Search, X } from 'lucide-react';

export const SearchBar = ({
  placeholder = 'Search by ID, title, description, or location...',
  value: controlledValue,
  onChange,
  onSearch,
}) => {
  const [keyword, setKeyword] = useState(controlledValue || '');

  useEffect(() => {
    if (controlledValue !== undefined) {
      setKeyword(controlledValue);
    }
  }, [controlledValue]);

  const handleInputChange = (e) => {
    const val = e.target.value;
    setKeyword(val);
    if (onChange) onChange(val);
  };

  const handleClear = () => {
    setKeyword('');
    if (onChange) onChange('');
    if (onSearch) onSearch('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && onSearch) {
      onSearch(keyword);
    }
  };

  return (
    <div className="relative w-full">
      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
        <Search className="h-4 w-4 text-slate-400" />
      </div>
      <input
        type="text"
        value={keyword}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-9 text-sm text-slate-800 placeholder-slate-400 shadow-sm transition-colors focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
      />
      {keyword && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};

export default SearchBar;
