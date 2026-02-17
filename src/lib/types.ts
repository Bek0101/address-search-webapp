/**
 * AddressRow type - represents a single address record from the CSV
 */
export interface AddressRow {
  zip7: string; // 7-digit postal code (string to preserve leading zeros)
  prefKanji: string; // Prefecture in Kanji
  cityKanji: string; // City in Kanji
  townKanji: string; // Town in Kanji
  prefKanaNorm: string; // Prefecture in normalized Hiragana
  cityKanaNorm: string; // City in normalized Hiragana
  townKanaNorm: string; // Town in normalized Hiragana
  indexKey: string; // index_key: firstChar(prefKana) + firstChar(cityKana) + townKana
}

/**
 * SearchResult - search results with metadata
 */
export interface SearchResult {
  success: boolean;
  mode: 'kana' | 'zip';
  query: string;
  hitCount: number;
  items: AddressRow[];
  error?: string;
}

/**
 * Worker message types
 */
export type WorkerMessage = 
  | { type: 'load-csv'; csvUrl: string }
  | { type: 'search'; mode: 'kana' | 'zip'; query: string }
  | { type: 'ready' };

export type WorkerResponse =
  | { type: 'ready'; hitCount?: number; error?: string }
  | { type: 'search-result'; result: SearchResult };
