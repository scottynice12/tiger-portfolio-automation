// Copies a piece of OnlineGDB work into onlinegdb/projects/<slug>/ and rebuilds the site fast.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { LANG_BY_EXT } from './analyze.mjs';
import { slugify, guessTitle } from './onlinegdb.mjs';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PROJECTS = path.join(ROOT, 'onlinegdb/projects');

// Fingerprint of a project's code, ignoring line-ending differences.
function codeHash(files) {
  const h = crypto.createHash('sha1');
  for (const f of [...files].sort((a, b) => path.basename(a).localeCompare(path.basename(b)))) {
    h.update(path.basename(f)); h.update(fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n').trim());
  }
  return h.digest('hex');
}

// The original OnlineGDB name can contain course labels ("CS 101", textbook section numbers),
// so only a one-way fingerprint of it is stored: enough to recognise the project on later syncs.
export function sourceKey(name) {
  return crypto.createHash('sha1').update(String(name)).digest('hex').slice(0, 16);
}

// Meaningful code lines (no blank lines, braces, imports or comments), used to recognise a project
// whose name AND code both changed since the last sync.
function codeLines(files) {
  return new Set(files.flatMap(f => fs.readFileSync(f, "utf8").split(String.fromCharCode(10)))
    .map(l => l.trim().replace(/\s+/g, ' '))
    .filter(l => l.length >= 8 && /[a-z0-9]/i.test(l) && !/^(import|#include|using|package|public static void main|\/\/|\*|\/\*|#)/.test(l)));
}
function similarity(a, b) {
  let both = 0;
  for (const x of a) if (b.has(x)) both++;
  if (both < 5) return 0;
  const jaccard = both / (a.size + b.size - both);
  const overlap = both / Math.min(a.size, b.size);
  return Math.max(jaccard, overlap >= 0.8 ? overlap * 0.75 : 0);
}
const RENAME_MATCH = 0.5;
const codeFilesIn = dir => fs.readdirSync(dir).filter(n => LANG_BY_EXT[path.extname(n).toLowerCase()]).map(n => path.join(dir, n));

export function existingProjects() {
  if (!fs.existsSync(PROJECTS)) return [];
  return fs.readdirSync(PROJECTS).map(slug => {
    const dir = path.join(PROJECTS, slug);
    const f = path.join(dir, 'meta.json');
    if (!fs.existsSync(f)) return null;
    const meta = JSON.parse(fs.readFileSync(f, 'utf8'));
    if (meta.sourceName) { // older format stored the readable name: replace it with the fingerprint
      meta.sourceKey = sourceKey(meta.sourceName); delete meta.sourceName;
      fs.writeFileSync(f, JSON.stringify(meta, null, 2));
    }
    if (!meta.hash) { // projects added before fingerprints existed
      const code = codeFilesIn(dir);
      if (code.length) { meta.hash = codeHash(code); fs.writeFileSync(f, JSON.stringify(meta, null, 2)); }
    }
    return { slug, meta };
  }).filter(Boolean);
}

// opts.title       title chosen by you (always wins)
// opts.defaultTitle title to use only for a brand-new project (e.g. the OnlineGDB project name)
// opts.sourceName  the project's name on OnlineGDB, used to recognise it on later syncs
// opts.writtenAt   when the code was last edited (from the download), else now
// opts.renameCandidates  slugs of projects whose OnlineGDB name vanished in this sync (renamed or deleted).
//                  A project that matches nothing else is compared with these by code, so renaming AND
//                  editing a project in the same week updates the old copy instead of adding a duplicate.
//                  A matched slug is removed from the array so it can't be claimed twice.
export function ingestFiles(filePaths, { title, defaultTitle, link, summary, sourceName, writtenAt, baseline, renameCandidates } = {}) {
  const files = filePaths.filter(f => LANG_BY_EXT[path.extname(f).toLowerCase()]);
  if (!files.length) throw new Error('No source code files found (.cpp, .java, .py, .sql, ...).');
  const biggest = files.reduce((a, b) => fs.statSync(a).size >= fs.statSync(b).size ? a : b);
  const hash = codeHash(files);

  // Find the same project if we already have it: by OnlineGDB name, then identical code, then title.
  const known = existingProjects();
  const key = sourceName ? sourceKey(sourceName) : '';
  let match = (key && known.find(p => p.meta.sourceKey === key))
    || known.find(p => p.meta.hash === hash)
    || (title && known.find(p => p.slug === slugify(title)));
  if (!match && renameCandidates?.length) {
    const mine = codeLines(files);
    const lang = LANG_BY_EXT[path.extname(biggest).toLowerCase()];
    let best = null, bestScore = 0;
    for (const slug of renameCandidates) {
      const dir = path.join(PROJECTS, slug);
      if (!fs.existsSync(dir)) continue;
      const theirs = codeFilesIn(dir);
      if (!theirs.some(f => LANG_BY_EXT[path.extname(f).toLowerCase()] === lang)) continue;
      const score = similarity(mine, codeLines(theirs));
      if (score > bestScore) { best = slug; bestScore = score; }
    }
    if (best && bestScore >= RENAME_MATCH) match = known.find(p => p.slug === best);
  }
  if (match && renameCandidates) { const i = renameCandidates.indexOf(match.slug); if (i >= 0) renameCandidates.splice(i, 1); }
  const old = match?.meta || {};
  // Renamed on OnlineGDB: the project keeps its folder (and history) but takes the new name.
  const renamed = Boolean(match && key && old.sourceKey && old.sourceKey !== key);
  if (match && old.hash === hash && !title && !summary && !link) {
    if (renamed && defaultTitle && defaultTitle !== old.title) {
      writeMeta(match.slug, { ...old, sourceKey: key, title: defaultTitle });
      return { slug: match.slug, title: defaultTitle, updated: true, renamed: true, from: old.title };
    }
    if (key && old.sourceKey !== key) writeMeta(match.slug, { ...old, sourceKey: key });
    return { slug: match.slug, title: old.title, updated: false, unchanged: true };
  }

  const name = title || (renamed && defaultTitle) || old.title || defaultTitle || guessTitle(fs.readFileSync(biggest, 'utf8'), path.basename(biggest, path.extname(biggest)));
  const slug = match?.slug || uniqueSlug(slugify(name), known);
  const dir = path.join(PROJECTS, slug);
  fs.mkdirSync(dir, { recursive: true });
  // Replace the old code files so renamed/deleted files don't linger.
  for (const f of fs.readdirSync(dir)) if (LANG_BY_EXT[path.extname(f).toLowerCase()]) fs.rmSync(path.join(dir, f));
  for (const f of files) fs.copyFileSync(f, path.join(dir, path.basename(f)));

  const when = writtenAt || new Date().toISOString();
  const meta = { ...old, title: name, hash, addedAt: old.addedAt || when, updatedAt: when };
  // Baseline = imported in the first bulk sync, real edit date unknown: never shown as "fresh".
  if (baseline && !match) meta.baseline = true; else delete meta.baseline;
  if (key) meta.sourceKey = key;
  if (link) meta.link = link;
  if (summary) meta.summary = summary;
  writeMeta(slug, meta);
  return { slug, dir, title: name, updated: Boolean(match), renamed, from: renamed ? old.title : undefined };
}

function writeMeta(slug, meta) { fs.writeFileSync(path.join(PROJECTS, slug, 'meta.json'), JSON.stringify(meta, null, 2)); }
function uniqueSlug(base, known) {
  const taken = new Set(known.map(p => p.slug));
  let s = base, i = 2;
  while (taken.has(s)) s = `${base}-${i++}`;
  return s;
}

export function ingestCode(code, ext, opts) {
  const tmp = path.join(ROOT, 'data/tmp');
  fs.mkdirSync(tmp, { recursive: true });
  const file = path.join(tmp, `main${ext}`);
  fs.writeFileSync(file, code);
  try { return ingestFiles([file], opts); } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}

// Files sent straight from the OnlineGDB editor: [{ name, content }]
export function ingestSources(sources, opts) {
  const ok = sources.filter(s => s && typeof s.content === 'string' && LANG_BY_EXT[path.extname(String(s.name)).toLowerCase()]);
  if (!ok.length) throw new Error('No supported source files in this project.');
  const tmp = fs.mkdtempSync(path.join(ROOT, 'data/tmp-'));
  try {
    const files = ok.map(s => {
      const file = path.join(tmp, path.basename(String(s.name)).replace(/[^\w.\-]/g, '_'));
      fs.writeFileSync(file, s.content);
      return file;
    });
    return ingestFiles(files, opts);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}

// Rebuild from cached GitHub data: takes about a second.
export function quickRebuild() {
  const r = spawnSync(process.execPath, [path.join(ROOT, 'scripts/build.mjs'), '--offline'], { stdio: 'inherit' });
  return r.status === 0;
}
