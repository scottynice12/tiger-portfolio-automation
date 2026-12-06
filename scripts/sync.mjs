// Weekly OnlineGDB sync.
//   1. On OnlineGDB > My Projects, click "Download All".
//   2. npm run sync              (uses the newest zip in your Downloads folder)
//      npm run sync -- some.zip  (or a specific zip)
// If `npm run watch` is running, step 2 happens by itself.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ROOT, quickRebuild } from './lib/ingest.mjs';
import { syncZip, zipHasCode } from './lib/zipsync.mjs';

const profile = JSON.parse(fs.readFileSync(path.join(ROOT, 'config/profile.json'), 'utf8'));
const inbox = (process.env.PORTFOLIO_INBOX || profile.inboxDir || '~/Downloads').replace(/^~/, os.homedir());

let zip = process.argv[2];
if (!zip) {
  const zips = fs.readdirSync(inbox).filter(f => f.toLowerCase().endsWith('.zip'))
    .map(f => path.join(inbox, f)).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
  zip = zips.slice(0, 5).find(zipHasCode);
  if (!zip) { console.error(`No OnlineGDB zip found in ${inbox}. Click "Download All" on OnlineGDB > My Projects first.`); process.exit(1); }
}

console.log(`Syncing ${path.basename(zip)}`);
const r = runSync(zip);
if (r.added.length || r.updated.length) quickRebuild();

export function runSync(file) {
  const res = syncZip(file, { exclude: profile.onlinegdbExclude || [] });
  for (const t of res.added) console.log(`  + new      ${t}`);
  for (const t of res.updated) console.log(`  ~ updated  ${t}`);
  if (res.unchanged) console.log(`  = ${res.unchanged} unchanged`);
  for (const t of res.skipped) console.log(`  - skipped  ${t}`);
  return res;
}
