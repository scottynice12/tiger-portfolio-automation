// Leave this running while you code on OnlineGDB. Anything you download from OnlineGDB
// shows up in the portfolio within seconds:
//   - a single file (Download button in the editor)  -> added as one project
//   - the "Download All" zip from My Projects          -> full sync: new + edited projects
//   npm run watch
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ROOT, ingestFiles, quickRebuild } from './lib/ingest.mjs';
import { syncZip, zipHasCode } from './lib/zipsync.mjs';

const profile = JSON.parse(fs.readFileSync(path.join(ROOT, 'config/profile.json'), 'utf8'));
const inbox = (process.env.PORTFOLIO_INBOX || profile.inboxDir || '~/Downloads').replace(/^~/, os.homedir());
const exts = new Set(profile.inboxExtensions);
const startedAt = Date.now();
const seen = new Map();
let timer = null; const queue = new Set();

console.log(`Watching ${inbox} for OnlineGDB downloads (single files or the Download All zip). Ctrl+C to stop.`);
// Optional time limit (used by the weekly reminder): WATCH_MINUTES=30
const limit = Number(process.env.WATCH_MINUTES);
if (limit > 0) {
  console.log(`This window closes by itself in ${limit} minutes.`);
  setTimeout(() => { console.log('Time is up, stopping.'); process.exit(0); }, limit * 60e3);
}
fs.watch(inbox, (event, name) => {
  if (!name) return;
  const ext = path.extname(name).toLowerCase();
  if (!exts.has(ext) && ext !== '.zip') return;
  queue.add(path.join(inbox, name));
  clearTimeout(timer);
  timer = setTimeout(flush, 2000); // let the browser finish writing
});

function flush() {
  let changed = false;
  for (const file of queue) {
    try {
      const st = fs.statSync(file);
      if (st.mtimeMs < startedAt || seen.get(file) === st.mtimeMs) continue;
      seen.set(file, st.mtimeMs);
      if (file.toLowerCase().endsWith('.zip')) {
        if (!zipHasCode(file)) continue; // some other zip
        const r = syncZip(file, { exclude: profile.onlinegdbExclude || [] });
        console.log(`Synced ${path.basename(file)}: ${r.added.length} new, ${r.updated.length} updated, ${r.unchanged} unchanged`);
        for (const t of r.added) console.log(`  + ${t}`);
        for (const t of r.updated) console.log(`  ~ ${t}`);
        if (r.added.length || r.updated.length) changed = true;
      } else {
        const r = ingestFiles([file]);
        if (r.unchanged) continue;
        console.log(`${r.updated ? 'Updated' : 'Added'} "${r.title}" from ${path.basename(file)}  (rename it in onlinegdb/projects/${r.slug}/meta.json)`);
        changed = true;
      }
    } catch (e) { console.warn(`Skipped ${path.basename(file)}: ${e.message}`); }
  }
  queue.clear();
  if (changed) quickRebuild();
}
