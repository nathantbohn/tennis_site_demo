/**
 * A short, stable fingerprint of any JSON-like value. Not cryptographic: it
 * only has to change when the value does (see lib/preview-edits.ts, which
 * uses it to tell whether saved preview edits still match the site's data).
 */
export function fingerprint(value: unknown): string {
  const text = JSON.stringify(value) ?? "";
  // FNV-1a, 32-bit.
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return `${text.length.toString(36)}-${(hash >>> 0).toString(36)}`;
}
