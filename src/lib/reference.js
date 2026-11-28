// Unambiguous characters only (no 0/O, 1/I/L) so references are easy to read over the phone.
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export function generateReference() {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return `SAS-${Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('')}`;
}
