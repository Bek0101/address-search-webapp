import React, { useEffect, useRef, useState } from 'react';
import type { AddressRow, SearchResult, WorkerMessage, WorkerResponse } from './lib/types';
import SearchForm from './components/SearchForm';
import ResultsTable from './components/ResultsTable';
import ConfirmModal from './components/ConfirmModal';
import { normalizeKana } from './lib/normalizeKana';
import './App.css';

function App() {
  const workerRef = useRef<Worker | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchResults, setSearchResults] = useState<SearchResult | null>(null);
  const [selectedAddress, setSelectedAddress] = useState<AddressRow | null>(null);
  const [showModal, setShowModal] = useState(false);

  // Initialize Web Worker
  useEffect(() => {
    // Import worker as URL
    const csvWorkerUrl = new URL('./workers/csvWorker.ts', import.meta.url);
    const worker = new Worker(csvWorkerUrl, { type: 'module' });

    worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
      const response = event.data;

      if (response.type === 'ready') {
        if (response.error) {
          setError(response.error);
          setIsLoading(false);
        } else {
          setError(null);
          setIsLoading(false);
          console.log('CSV Worker ready, total records:', response.hitCount);
        }
      } else if (response.type === 'search-result') {
        setSearchResults(response.result);
      }
    };

    worker.onerror = (event: ErrorEvent) => {
      console.error('[Main] Worker error:', event.message);
      setError(`Worker error: ${event.message}`);
      setIsLoading(false);
    };

    // Load CSV
    const message: WorkerMessage = {
      type: 'load-csv',
      csvUrl: '/data/utf_ken_all.csv',
    };
    worker.postMessage(message);

    workerRef.current = worker;

    return () => {
      worker.terminate();
    };
  }, []);

  const handleSearch = (mode: 'kana' | 'zip', query: string) => {
    if (!workerRef.current) return;

    if (mode === 'kana') {
      const normalized = normalizeKana(query);
      if (normalized.length < 2) {
        setSearchResults({
          success: true,
          mode: 'kana',
          query: normalized,
          hitCount: 0,
          items: [],
        });
        return;
      }
      const message: WorkerMessage = {
        type: 'search',
        mode: 'kana',
        query: normalized,
      };
      workerRef.current.postMessage(message);
    } else if (mode === 'zip') {
      // Validate zip
      const cleanZip = query.replace(/\D/g, '');
      if (cleanZip.length !== 7) {
        setSearchResults({
          success: true,
          mode: 'zip',
          query: cleanZip,
          hitCount: 0,
          items: [],
        });
        return;
      }
      const message: WorkerMessage = {
        type: 'search',
        mode: 'zip',
        query: cleanZip,
      };
      workerRef.current.postMessage(message);
    }
  };

  const handleSelectAddress = (address: AddressRow) => {
    setSelectedAddress(address);
    setShowModal(true);
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>🇯🇵 Japan Post Address Search</h1>
        <p className="subtitle">Operator Tool - Postal Code & Kana Search</p>
      </header>

      {error && (
        <div className="error-banner">
          <span>⚠️ {error}</span>
        </div>
      )}

      {isLoading && (
        <div className="loading-banner">
          <span>⏳ Loading postal code database...</span>
        </div>
      )}

      {!isLoading && !error && (
        <>
          <main className="app-main">
            <SearchForm onSearch={handleSearch} />

            {searchResults && (
              <>
                <div className="results-metadata">
                  <span className="hit-count">
                    Found: <strong>{searchResults.hitCount}</strong> address(es)
                  </span>
                  {searchResults.hitCount > 0 && searchResults.hitCount > 100 && (
                    <span className="hit-limit">
                      (Showing first 100 results)
                    </span>
                  )}
                </div>

                {searchResults.items.length > 0 ? (
                  <ResultsTable
                    results={searchResults.items}
                    onSelectRow={handleSelectAddress}
                  />
                ) : (
                  <div className="no-results">
                    <p>No addresses found. Try different search terms.</p>
                  </div>
                )}
              </>
            )}
          </main>

          {showModal && selectedAddress && (
            <ConfirmModal
              address={selectedAddress}
              onClose={() => setShowModal(false)}
            />
          )}
        </>
      )}
    </div>
  );
}

export default App;
