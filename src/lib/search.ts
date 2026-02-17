/**
 * Binary search to find the starting index of a prefix in a sorted array
 * Returns the index where the prefix match begins
 * 
 * @param array - Sorted array of items with an 'indexKey' property
 * @param prefix - Prefix to search for
 * @param getKey - Function to extract the key from an item (default: item.indexKey)
 * @returns Starting index of matching items, or -1 if not found
 */
export function binarySearchPrefix<T extends { indexKey: string }>(
  array: T[],
  prefix: string,
  getKey = (item: T) => item.indexKey
): number {
  let left = 0;
  let right = array.length - 1;
  let result = -1;

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    const key = getKey(array[mid]);

    if (key.startsWith(prefix)) {
      result = mid;
      right = mid - 1; // Continue searching left for the first match
    } else if (key < prefix) {
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }

  return result;
}

/**
 * Find the end index of prefix matches in a sorted array
 * 
 * @param array - Sorted array of items with an 'indexKey' property
 * @param prefix - Prefix to search for
 * @param getKey - Function to extract the key from an item
 * @returns Ending index (inclusive) of matching items
 */
export function binarySearchPrefixEnd<T extends { indexKey: string }>(
  array: T[],
  prefix: string,
  getKey = (item: T) => item.indexKey
): number {
  let left = 0;
  let right = array.length - 1;
  let result = -1;

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    const key = getKey(array[mid]);

    if (key.startsWith(prefix)) {
      result = mid;
      left = mid + 1; // Continue searching right for the last match
    } else if (key < prefix) {
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }

  return result;
}

/**
 * Get all items matching a prefix using binary search
 * 
 * @param array - Sorted array to search
 * @param prefix - Prefix to match
 * @param getKey - Function to extract key from item
 * @returns Array of matching items
 */
export function searchByPrefix<T extends { indexKey: string }>(
  array: T[],
  prefix: string,
  getKey = (item: T) => item.indexKey
): T[] {
  if (!prefix || array.length === 0) {
    return [];
  }

  const startIdx = binarySearchPrefix(array, prefix, getKey);
  if (startIdx === -1) {
    return [];
  }

  const endIdx = binarySearchPrefixEnd(array, prefix, getKey);
  return array.slice(startIdx, endIdx + 1);
}

/**
 * Validate zip code format (must be exactly 7 digits, can have leading zeros)
 * 
 * @param zip - Zip code to validate
 * @returns True if valid
 */
export function isValidZip7(zip: string): boolean {
  return /^\d{7}$/.test(zip);
}

/**
 * Sort array by indexKey for binary search compatibility
 * 
 * @param array - Array to sort
 * @returns Sorted array
 */
export function sortByIndexKey<T extends { indexKey: string }>(array: T[]): T[] {
  return [...array].sort((a, b) => a.indexKey.localeCompare(b.indexKey, 'ja'));
}
