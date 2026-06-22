/**
 * PII masking helpers — used ONLY for debug logging, not UI display.
 */

/**
 * Mask an email address for safe debug output.
 * Returns the first character, '***', then '@' and the full domain.
 * e.g. "jane@example.com" → "j***@example.com"
 * @param {string} email
 * @returns {string} The masked email string.
 */
export function maskEmail(email) {
  if (typeof email !== 'string' || !email.includes('@')) {
    return '***';
  }
  const [local, domain] = email.split('@');
  const firstChar = local.length > 0 ? local[0] : '';
  return `${firstChar}***@${domain}`;
}

/**
 * Mask a person's name for safe debug output.
 * Returns the first name followed by the last-name initial and a period.
 * e.g. "Jane Doe" → "Jane D."
 * @param {string} name
 * @returns {string} The masked name string.
 */
export function maskName(name) {
  if (typeof name !== 'string' || name.trim().length === 0) {
    return '***';
  }
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0];
  }
  const firstName = parts[0];
  const lastInitial = parts[parts.length - 1][0];
  return `${firstName} ${lastInitial}.`;
}
