/**
 * ID generation utility with crypto.randomUUID fallback.
 */

/**
 * Generate a UUID string.
 * Uses crypto.randomUUID() when available; falls back to a Math.random-based
 * v4-style UUID for older browsers.
 * @returns {string} A UUID string.
 */
export function generateId() {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
  } catch {
    // Fall through to manual generation.
  }

  // Math.random fallback (v4-style UUID pattern).
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
