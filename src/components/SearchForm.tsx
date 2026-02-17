import React, { useState } from 'react';
import './SearchForm.css';

interface SearchFormProps {
  onSearch: (mode: 'kana' | 'zip', query: string) => void;
}

const SearchForm: React.FC<SearchFormProps> = ({ onSearch }) => {
  const [kanaInput, setKanaInput] = useState('');
  const [zipInput, setZipInput] = useState('');

  const handleKanaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setKanaInput(value);
    setZipInput(''); // Clear zip when kana is entered
    if (value.length >= 2) {
      onSearch('kana', value);
    }
  };

  const handleZipChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, ''); // Only digits
    if (value.length > 7) {
      value = value.slice(0, 7);
    }
    setZipInput(value);
    setKanaInput(''); // Clear kana when zip is entered
    if (value.length === 7) {
      onSearch('zip', value);
    }
  };

  const handleKanaClear = () => {
    setKanaInput('');
  };

  const handleZipClear = () => {
    setZipInput('');
  };

  return (
    <div className="search-form">
      <div className="search-section">
        <label htmlFor="kana-input" className="input-label">
          📝 Kana Search (Hiragana)
        </label>
        <p className="input-hint">
          Enter 2+ characters to search. Example: あざぶ, ぶ, など
        </p>
        <div className="input-wrapper">
          <input
            id="kana-input"
            type="text"
            value={kanaInput}
            onChange={handleKanaChange}
            placeholder="Type hiragana (e.g., あざぶ)"
            className="search-input"
            autoComplete="off"
          />
          {kanaInput && (
            <button
              onClick={handleKanaClear}
              className="clear-button"
              aria-label="Clear kana input"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      <div className="divider">OR</div>

      <div className="search-section">
        <label htmlFor="zip-input" className="input-label">
          🔢 Postal Code Search (ZIP-7)
        </label>
        <p className="input-hint">
          Enter exactly 7 digits. Example: 1060047, 5410048
        </p>
        <div className="input-wrapper">
          <input
            id="zip-input"
            type="text"
            value={zipInput}
            onChange={handleZipChange}
            placeholder="7-digit postal code"
            className="search-input"
            maxLength={7}
            inputMode="numeric"
            autoComplete="off"
          />
          {zipInput && (
            <button
              onClick={handleZipClear}
              className="clear-button"
              aria-label="Clear zip input"
            >
              ✕
            </button>
          )}
        </div>
        {zipInput && zipInput.length < 7 && (
          <p className="input-status">
            {7 - zipInput.length} digit(s) remaining
          </p>
        )}
      </div>
    </div>
  );
};

export default SearchForm;
