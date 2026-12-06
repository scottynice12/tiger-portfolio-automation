// Run by the Sunday scheduled task ("Tiger Portfolio Automation weekly sync").
// Opens OnlineGDB > My Projects in Edge, then watches Downloads for 30 minutes.
// All you do is click "Download All"; new and edited projects are imported and the site rebuilds.
// When the download is imported, the changes are committed and pushed to GitHub automatically.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { pullLatest } from './lib/publish.mjs';

const URL = 'https://www.onlinegdb.com/myfiles';
const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe']
  .find(p => fs.existsSync(p));
pullLatest(); // get the daily refresh commits first so the push later is clean
if (edge) spawn(edge, [URL], { detached: true, stdio: 'ignore' }).unref();
else spawn('cmd', ['/c', 'start', '', URL], { detached: true, stdio: 'ignore' }).unref(); // default browser

console.log('Tiger Portfolio Automation: weekly sync');
console.log('1. OnlineGDB "My Projects" is opening in Edge.');
console.log('2. Click "Download All". That\'s it: this window imports it, rebuilds your portfolio and pushes it to GitHub.\n');
process.env.WATCH_MINUTES ||= '30';
await import('./watch.mjs');
