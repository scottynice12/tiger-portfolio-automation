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

function existingProjects() {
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
      const code = fs.readdirSync(dir).filter(n => LANG_BY_EXT[path.extname(n).toLowerCase()]).map(n => path.join(dir, n));
      if (code.length) { meta.hash = codeHash(code); fs.writeFileSync(f, JSON.stringify(meta, null, 2)); }
    }
    return { slug, meta };
  }).filter(Boolean);
}

// opts.title       title chosen by you (always wins)
// opts.defaultTitle title to use only for a brand-new project (e.g. the OnlineGDB project name)
// opts.sourceName  the project's name on OnlineGDB, used to recognise it on later syncs
// opts.writtenAt   when the code was last edited (from the download), else now
export function ingestFiles(filePaths, { title, defaultTitle, link, summary, sourceName, writtenAt, baseline } = {}) {
  const files = filePaths.filter(f => LANG_BY_EXT[path.extname(f).toLowerCase()]);
  if (!files.length) throw new Error('No source code files found (.cpp, .java, .py, .sql, ...).');
  const biggest = files.reduce((a, b) => fs.statSync(a).size >= fs.statSync(b).size ? a : b);
  const hash = codeHash(files);

  // Find the same project if we already have it: by OnlineGDB name, then identical code, then title.
  const known = existingProjects();
  const key = sourceName ? sourceKey(sourceName) : '';
  const match = (key && known.find(p => p.meta.sourceKey === key))
    || known.find(p => p.meta.hash === hash)
    || (title && known.find(p => p.slug === slugify(title)));
  const old = match?.meta || {};
  if (match && old.hash === hash && !title && !summary && !link) {
    if (key && old.sourceKey !== key) writeMeta(match.slug, { ...old, sourceKey: key });
    return { slug: match.slug, title: old.title, updated: false, unchanged: true };
  }

  const name = title || old.title || defaultTitle || guessTitle(fs.readFileSync(biggest, 'utf8'), path.basename(biggest, path.extname(biggest)));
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
  return { slug, dir, title: name, updated: Boolean(match) };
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
