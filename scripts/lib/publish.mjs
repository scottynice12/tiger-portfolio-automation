// Sends the updated portfolio to GitHub after a sync: commit everything that changed, then push.
// The GitHub Action also commits (the daily refresh), so we pull first and, if the push is still
// rejected, replay our commit on top of GitHub's (keeping our copy of any generated file).
// Turn it off with "autoPush": false in config/profile.json, or AUTO_PUSH=0 for one run.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT } from './ingest.mjs';

const git = (...args) => spawnSync('git', args, { cwd: ROOT, encoding: 'utf8' });

export function autoPushEnabled() {
  if (process.env.AUTO_PUSH === '0') return false;
  if (!fs.existsSync(path.join(ROOT, '.git'))) return false;
  const profile = JSON.parse(fs.readFileSync(path.join(ROOT, 'config/profile.json'), 'utf8'));
  return profile.autoPush !== false;
}

// Bring in the daily refresh commits before changing anything, so the push is a simple fast-forward.
export function pullLatest() {
  if (!autoPushEnabled()) return;
  const r = git('pull', '--rebase', '--autostash', '--quiet');
  if (r.status !== 0) console.warn(`  (could not pull from GitHub first: ${(r.stderr || r.stdout).trim().split('\n')[0]})`);
}

export function publish(message) {
  if (!autoPushEnabled()) return false;
  git('add', '-A');
  if (git('diff', '--cached', '--quiet').status === 0) { console.log('Nothing new to push.'); return true; }
  const c = git('commit', '--quiet', '-m', message);
  if (c.status !== 0) { console.warn(`Commit failed: ${(c.stderr || c.stdout).trim()}`); return false; }
  console.log('Pushing to GitHub...');
  let p = git('push', '--quiet');
  if (p.status !== 0) {
    const r = git('pull', '--rebase', '-X', 'theirs', '--quiet'); // "theirs" = our commit during a rebase
    if (r.status !== 0) {
      git('rebase', '--abort');
      console.warn('Push failed: GitHub has changes that could not be merged automatically.\n'
        + '  Your sync is saved in a local commit. Fix it later with: git pull, then git push');
      return false;
    }
    p = git('push', '--quiet');
  }
  if (p.status !== 0) {
    console.warn(`Push failed (${(p.stderr || '').trim().split('\n').pop()}).\n  Your sync is saved in a local commit; run "git push" when you are online.`);
    return false;
  }
  console.log('Pushed. The live site updates in about a minute.');
  return true;
}
