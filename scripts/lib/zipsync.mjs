// Weekly sync from OnlineGDB's "Download All" zip.
// Each folder in the zip is one project ("<project name>/<file>"). Only new or changed projects are imported.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { LANG_BY_EXT } from './analyze.mjs';
import { ingestFiles, existingProjects, sourceKey } from './ingest.mjs';
import { readZip } from './zipread.mjs';
import { fileURLToPath } from 'node:url';

const isCode = f => Boolean(LANG_BY_EXT[path.extname(f).toLowerCase()]);

// OnlineGDB sometimes exports a file with no extension (e.g. "source code"): work out the language.
function guessExt(text) {
  if (/#include\s*<iostream>|std::|cout\s*<</.test(text)) return '.cpp';
  if (/#include\s*<stdio\.h>|printf\s*\(/.test(text) && !/System\.out/.test(text)) return '.c';
  if (/public\s+(static\s+void\s+main|class)|System\.out\.print/.test(text)) return '.java';
  if (/\b(select|create\s+table|insert\s+into)\b/i.test(text)) return '.sql';
  if (/^\s*(def |import |print\()/m.test(text)) return '.py';
  return '';
}

// "find-smallest-letter-greater-than-target Java" -> "Find Smallest Letter Greater Than Target (Java)"
// "9.18 Project : Grocery list editor with undo stack CS 101" -> "Grocery List Editor With Undo Stack"
export function prettyProjectName(raw) {
  let s = raw.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  const cleaned = s
    .replace(/^(csc|cst|cis|cs|itt)\s*\d+[a-z]?\s*:?\s*/i, '')     // leading course code
    .replace(/^\d+(\.\d+)*\s*:?\s*/, '')                         // textbook section numbers
    .replace(/\b(csc|cst|cis|itt)\s*\d{3}[a-z]?\b\s*:?/gi, ' ')      // course code anywhere else
    .replace(/^(zylab training|lab|project)\s*:?\s+/i, '')         // "LAB:" / "Project :" / "project "
    .replace(/^(zylab training|lab|project)\s*:?\s+/i, '')
    .replace(/\s+(csc|cst|cis|cs|itt)\s*\d+[a-z]?$/i, '')            // course codes
    .replace(/\s+(modules?\s*\d*|exceptions|inheritances?|objects and classes)$/i, '') // course unit tags
    .replace(/\bpt\.?\s*(\d)\b/i, '(Part $1)')                       // "pt.2" -> "(Part 2)"
    .replace(/(\w)\(/g, '$1 (')                                       // "Inventory(Linked List)" -> "Inventory (Linked List)"
    .trim();
  if (cleaned.length >= 4) s = cleaned;
  const lang = s.match(/\s(java|python ?3?|c\+\+|cpp|c#|sql|javascript|js|c)$/i);
  if (lang) s = s.slice(0, lang.index).trim();
  s = s.replace(/(^|[\s(])([a-z])/g, (m, sp, c) => sp + c.toUpperCase()).replace(/\bSql\b/g, 'SQL');
  if (lang) {
    const l = lang[1].toLowerCase().replace(/\s?3$/, '');
    s += ` (${{ java: 'Java', python: 'Python', 'c++': 'C++', cpp: 'C++', 'c#': 'C#', sql: 'SQL', javascript: 'JavaScript', js: 'JavaScript', c: 'C' }[l] || lang[1]})`;
  }
  return s;
}

// Names that say nothing about the project ("18.1", "Modules 2", "Main"): let the code name it instead.
export function isGenericName(pretty) {
  const p = pretty.trim().replace(/^[\d.\s:]+/, '');
  return !p || /^(modules?|lab|project|main|untitled|test|new project|assignment|homework|hw)\s*\d*$/i.test(p);
}

// Title from the classes the code defines: "Pet & Cat Classes", "Item Node Class".
function titleFromClasses(texts) {
  const names = [...new Set(texts.flatMap(t => [...t.matchAll(/\b(?:class|interface|record|struct)\s+([A-Z]\w*)/g)].map(m => m[1])))]
    .filter(n => !/^(Main|LabProgram|Solution|Program|Driver|Test\w*)$/.test(n))
    .map(n => n.replace(/([a-z])([A-Z])/g, '$1 $2'));
  if (names.length >= 2) return `${names[0]} & ${names[1]} Classes`;
  if (names.length === 1) return `${names[0]} Class`;
  return undefined;
}

export function listProjects(zip) {
  const groups = new Map();
  for (const e of readZip(zip)) {
    const cut = e.name.lastIndexOf('/');
    const project = cut > 0 ? e.name.slice(0, cut) : path.basename(e.name, path.extname(e.name));
    let file = e.name.slice(cut + 1);
    if (!isCode(file)) {
      const ext = guessExt(e.data.toString('utf8'));
      if (!ext) continue;
      file = (file.replace(/\W+/g, '_') || 'main') + ext;
    }
    if (!groups.has(project)) groups.set(project, []);
    groups.get(project).push({ file, data: e.data, modified: e.modified });
  }
  return [...groups].map(([name, files]) => ({ name, files }));
}

const STATE = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../data/sync-state.json');

export function syncZip(zip, { exclude = [] } = {}) {
  const skip = new Set(exclude.map(s => s.trim().toLowerCase()));
  const result = { added: [], updated: [], renamed: [], unchanged: 0, skipped: [] };
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ogdb-sync-'));
  const projects = listProjects(zip);
  // Projects we have whose OnlineGDB name is not in this download were renamed (or deleted) on
  // OnlineGDB. New names are compared with them by code, so a rename + edit updates the old copy.
  const namesNow = new Set(projects.map(p => sourceKey(p.name)));
  const renameCandidates = existingProjects().filter(p => p.meta.sourceKey && !namesNow.has(p.meta.sourceKey)).map(p => p.slug);
  // The first sync sets a baseline: everything in it is "already existing", not new this week.
  const baseline = !fs.existsSync(STATE);
  // OnlineGDB stamps every file with the export time, not the edit time. If all stamps are within
  // a few minutes of each other they say nothing about when you wrote the code, so use "now".
  const stamps = projects.flatMap(p => p.files.map(f => f.modified.getTime()));
  const datesAreReal = stamps.length > 1 && Math.max(...stamps) - Math.min(...stamps) > 15 * 60e3;
  try {
    projects.forEach((p, i) => {
      if (skip.has(p.name.trim().toLowerCase())) { result.skipped.push(p.name); return; }
      const dir = path.join(tmp, String(i));
      fs.mkdirSync(dir);
      // Two files can map to the same name (e.g. "source code" and main.java): keep the larger.
      const byName = new Map();
      for (const f of p.files) if (!byName.has(f.file) || byName.get(f.file).data.length < f.data.length) byName.set(f.file, f);
      const paths = [...byName.values()].map(f => { const fp = path.join(dir, f.file); fs.writeFileSync(fp, f.data); return fp; });
      const writtenAt = datesAreReal ? new Date(Math.max(...p.files.map(f => f.modified.getTime()))).toISOString() : undefined;
      try {
        const pretty = prettyProjectName(p.name);
        const r = ingestFiles(paths, { sourceName: p.name, defaultTitle: isGenericName(pretty) ? titleFromClasses([...byName.values()].map(f => f.data.toString("utf8"))) : pretty, writtenAt, baseline, renameCandidates });
        if (r.unchanged) result.unchanged++;
        else if (r.renamed) result.renamed.push(`${r.from} -> ${r.title}`);
        else (r.updated ? result.updated : result.added).push(r.title);
      } catch (e) { result.skipped.push(`${p.name} (${e.message})`); }
    });
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  fs.mkdirSync(path.dirname(STATE), { recursive: true });
  fs.writeFileSync(STATE, JSON.stringify({ lastSync: new Date().toISOString(), zip: path.basename(zip), projects: projects.length, baselineSet: baseline || undefined }, null, 2));
  result.baseline = baseline;
  return result;
}

// Is this zip an OnlineGDB export? (Has code inside.)
export function zipHasCode(zip) {
  try { return listProjects(zip).length > 0; } catch { return false; }
}
