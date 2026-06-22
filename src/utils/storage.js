/**
 * Generic localStorage helper with JSON serialisation and error handling.
 */

/**
 * Retrieve and parse a JSON value from localStorage.
 * @param {string} key - The storage key.
 * @returns {*} The parsed value, or null on missing key / parse error.
 */
export function getItem(key) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) {
      return null;
    }
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/**
 * Stringify and store a value in localStorage.
 * @param {string} key - The storage key.
 * @param {*} value - The value to store (must be JSON-serialisable).
 */
export function setItem(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    // Quota exceeded or other storage error — surface to caller.
    console.error(`[storage] Failed to set "${key}":`, error);
  }
}

/**
 * Remove an item from localStorage.
 * @param {string} key - The storage key to remove.
 */
export function removeItem(key) {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error(`[storage] Failed to remove "${key}":`, error);
  }
}
