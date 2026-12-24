// Run locally with Node 20+ and a private JSON file outside the repository.
// node pack.mjs /path/to/private.json
import { webcrypto as crypto } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';

const { password, greeting, message, prize, signature } = JSON.parse(await readFile(process.argv[2], 'utf8'));
if (![password, greeting, message, prize, signature].every(value => typeof value === 'string' && value.trim())) {
  throw new Error('Provide password, greeting, message, prize and signature as nonempty strings.');
}
const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const encode = value => new TextEncoder().encode(value);
const material = await crypto.subtle.importKey('raw', encode(password), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey(
  { name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' },
  material, { name: 'AES-GCM', length: 256 }, false, ['encrypt']
);
const ciphertext = await crypto.subtle.encrypt(
  { name: 'AES-GCM', iv }, key, encode(JSON.stringify({ greeting, message, prize, signature }))
);
const payload = [salt, iv, ciphertext].map(bytes => Buffer.from(bytes).toString('base64'));
await writeFile(new URL('./gift.js', import.meta.url), 'const gift = ' + JSON.stringify(payload) + ';\n');
