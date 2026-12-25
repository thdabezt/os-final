import { mkdir, copyFile, cp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const out = new URL('../dist/', import.meta.url);
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
for (const file of ['index.html', 'styles.css', 'app.js', 'deck.js', 'solvers.js', 'favicon.svg']) {
  await copyFile(new URL('../' + file, import.meta.url), new URL(file, out));
}
await cp(new URL('../data/', import.meta.url), new URL('data/', out), { recursive: true });
await cp(new URL('../decks/', import.meta.url), new URL('decks/', out), { recursive: true });
await copyFile(new URL('../.nojekyll', import.meta.url), new URL('.nojekyll', out));

const names = (await readdir(out, { recursive: true })).map(name => name.replaceAll('\\', '/')).filter(name => /\.(js|css|html)$/.test(name)).sort();
const files = await Promise.all(names.map(async name => [name, await readFile(new URL(name, out), 'utf8')]));
const version = createHash('sha256').update(JSON.stringify(files)).digest('hex').slice(0, 10);
for (const [name, text] of files) {
  const versioned = name === 'index.html'
    ? text.replace(/(href|src)="(\.\/[\w./-]+\.(?:js|css))"/g, `$1="$2?v=${version}"`)
    : text.replace(/(\bfrom |\bimport\()'(\.[\w./-]+\.js)'/g, `$1'$2?v=${version}'`);
  if (versioned !== text) await writeFile(new URL(name, out), versioned);
}
console.log(`Static site built in dist/ (version ${version})`);
