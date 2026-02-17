import type { AddressRow, WorkerMessage, WorkerResponse } from '../lib/types';
import { normalizeKana, createIndexKey } from '../lib/normalizeKana';
import { searchByPrefix, isValidZip7, sortByIndexKey } from '../lib/search';

/**
 * CSV Worker
 * 
 * Loads and parses the Japan Post KEN_ALL CSV file.
 * Maintains indexes for fast searching by kana and zip code.
 * 
 * CSV format (15 columns, 0-based index):
 * - [2]: zip7 (postal code)
 * - [3]: prefKana (prefecture in katakana)
 * - [4]: cityKana (city in katakana)
 * - [5]: townKana (town in katakana)
 * - [6]: prefKanji (prefecture in kanji)
 * - [7]: cityKanji (city in kanji)
 * - [8]: townKanji (town in kanji)
 */

let addressData: AddressRow[] = [];
let kanaIndex: AddressRow[] = [];
let zipIndex: Map<string, AddressRow[]> = new Map();

/**
 * Parse CSV line handling quoted fields
 * Quotes can contain commas
 */
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        // Escaped quote
        current += '"';
        i++;
      } else {
        // Toggle quote state
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      // End of field
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }

  // Add last field
  result.push(current.trim());
  return result;
}

/**
 * Load and parse the CSV file
 */
async function loadCSV(csvUrl: string): Promise<void> {
  try {
    const response = await fetch(csvUrl);
    if (!response.ok) {
      throw new Error(`Failed to fetch CSV: ${response.statusText}`);
    }

    const text = await response.text();
    const lines = text.split('\n');

    addressData = [];
    zipIndex.clear();

    // Parse each line
    for (const line of lines) {
      if (!line.trim()) continue;

      const fields = parseCSVLine(line);
      if (fields.length < 9) continue;

      const zip7 = fields[2].trim();
      const prefKana = fields[3].trim();
      const cityKana = fields[4].trim();
      const townKana = fields[5].trim();
      const prefKanji = fields[6].trim();
      const cityKanji = fields[7].trim();
      const townKanji = fields[8].trim();

      // Skip if essential fields are empty
      if (!zip7 || !prefKanji || !cityKanji || !townKanji) {
        continue;
      }

      // Create normalized kana fields
      const prefKanaNorm = normalizeKana(prefKana);
      const cityKanaNorm = normalizeKana(cityKana);
      const townKanaNorm = normalizeKana(townKana);

      // Create index key
      const indexKey = createIndexKey(prefKana, cityKana, townKana);

      const row: AddressRow = {
        zip7,
        prefKanji,
        cityKanji,
        townKanji,
        prefKanaNorm,
        cityKanaNorm,
        townKanaNorm,
        indexKey,
      };

      addressData.push(row);

      // Build zip index
      if (!zipIndex.has(zip7)) {
        zipIndex.set(zip7, []);
      }
      zipIndex.get(zip7)!.push(row);
    }

    // Sort kana index for binary search
    kanaIndex = sortByIndexKey(addressData);

    console.log(`[CSV Worker] Loaded ${addressData.length} addresses`);
  } catch (error) {
    console.error('[CSV Worker] Error loading CSV:', error);
    throw error;
  }
}

/**
 * Search by kana key (hiragana prefix match)
 */
function searchByKana(query: string): AddressRow[] {
  if (query.length < 1) {
    return [];
  }
  
  // Require minimum length to avoid too many results
  if (query.length < 2) {
    return [];
  }

  const results = searchByPrefix(kanaIndex, query);
  
  // Limit results to prevent UI overload
  const MAX_RESULTS = 500;
  return results.slice(0, MAX_RESULTS);
}

/**
 * Search by zip code (7 digits)
 */
function searchByZip(query: string): AddressRow[] {
  if (!isValidZip7(query)) {
    return [];
  }

  return zipIndex.get(query) || [];
}

/**
 * Handle incoming messages from main thread
 */
self.onmessage = async (event: MessageEvent<WorkerMessage>) => {
  const message = event.data;

  try {
    if (message.type === 'load-csv') {
      await loadCSV(message.csvUrl);
      const response: WorkerResponse = {
        type: 'ready',
        hitCount: addressData.length,
      };
      self.postMessage(response);
    } else if (message.type === 'search') {
      let results: AddressRow[] = [];

      if (message.mode === 'kana') {
        results = searchByKana(message.query);
      } else if (message.mode === 'zip') {
        results = searchByZip(message.query);
      }

      const response: WorkerResponse = {
        type: 'search-result',
        result: {
          success: true,
          mode: message.mode,
          query: message.query,
          hitCount: results.length,
          items: results,
        },
      };
      self.postMessage(response);
    }
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Unknown error';
    const response: WorkerResponse = {
      type: 'ready',
      error: errorMsg,
    };
    self.postMessage(response);
  }
};

console.log('[CSV Worker] Initialized and ready');
