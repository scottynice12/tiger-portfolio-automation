// Add OnlineGDB work in one command.
//   npm run add -- path/to/main.cpp --title "Bank Account System"
//   npm run add -- path/to/project-folder --link https://onlinegdb.com/AbC123
//   npm run add -- https://onlinegdb.com/AbC123 --title "Bank Account System"
import fs from 'node:fs';
import path from 'node:path';
import { ingestFiles, ingestCode, quickRebuild } from './lib/ingest.mjs';
import { fetchShared } from './lib/gdblink.mjs';

const argv = process.argv.slice(2);
const opt = name => { const i = argv.indexOf(`--${name}`); return i >= 0 ? argv.splice(i, 2)[1] : undefined; };
const title = opt('title'), link = opt('link'), summary = opt('summary');
const target = argv[0];
if (!target) {
  console.log('Usage: npm run add -- <file | folder | onlinegdb share link> [--title "..."] [--summary "..."] [--link url]');
  process.exit(1);
}

let result;
if (/^https?:\/\//.test(target)) {
  const shared = await fetchShared(target);
  if (!shared) {
    console.error(`Could not read code from ${target}.\nOnlineGDB loads code with JavaScript, so links usually can't be read directly.
Use the "+ Add to portfolio" bookmark (npm run serve, then open http://localhost:4173/_add),
or Download the file and run: npm run add -- <downloaded file> --link ${target}`);
    process.exit(1);
  }
  result = ingestCode(shared.code, shared.ext, { title, summary, link: target });
} else {
  const p = path.resolve(target);
  const files = fs.statSync(p).isDirectory() ? fs.readdirSync(p).map(f => path.join(p, f)).filter(f => fs.statSync(f).isFile()) : [p];
  result = ingestFiles(files, { title, link, summary });
}
console.log(`${result.updated ? 'Updated' : 'Added'} "${result.title}" -> onlinegdb/projects/${result.slug}`);
quickRebuild();
