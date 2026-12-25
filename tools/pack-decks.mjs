import { createCipheriv, pbkdf2Sync, randomBytes } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { DECKS, DECK_LOCK } from '../deck.js';

const [images, passwordFile, out = 'decks'] = process.argv.slice(2);
if (!passwordFile) throw new Error('usage: node tools/pack-decks.mjs <folder with NN/*.webp> <password file> [output folder]');
const password = (await readFile(passwordFile, 'utf8')).trim();
if (password.length < 12) throw new Error('the password needs at least 12 characters');
const key = pbkdf2Sync(password, Buffer.from(DECK_LOCK.salt, 'base64'), DECK_LOCK.rounds, 32, 'sha256');

function webpSize(data) {
  if (data.toString('latin1', 12, 16) !== 'VP8 ') throw new Error('expected a lossy WebP image');
  return { width: data.readUInt16LE(26) & 0x3fff, height: data.readUInt16LE(28) & 0x3fff };
}

await mkdir(out, { recursive: true });
for (const [name, pages] of Object.values(DECKS).flat()) {
  const files = (await readdir(join(images, name))).filter(file => file.endsWith('.webp')).sort();
  if (files.length !== pages) throw new Error(`deck ${name}: ${files.length} images, expected ${pages}`);
  const slides = await Promise.all(files.map(file => readFile(join(images, name, file))));
  const head = Buffer.from(JSON.stringify({ ...webpSize(slides[0]), sizes: slides.map(slide => slide.length) }));
  const size = Buffer.alloc(4);
  size.writeUInt32BE(head.length);
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const sealed = Buffer.concat([iv, cipher.update(Buffer.concat([size, head, ...slides])), cipher.final(), cipher.getAuthTag()]);
  await writeFile(join(out, `${name}.bin`), sealed);
  console.log(`${name}: ${pages} slides, ${(sealed.length / 1e6).toFixed(2)} MB`);
}
