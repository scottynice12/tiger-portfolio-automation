// OnlineGDB work lives in onlinegdb/projects/<slug>/: the code files plus a meta.json.
// `npm run add` and `npm run watch` create those folders; this module reads them.
import fs from 'node:fs';
import path from 'node:path';
import { analyzeCode, toSkillList, levelFor, proofLine, leadingComment, synthesizeSummary, LANG_BY_EXT } from './analyze.mjs';

export function readOnlineGdb(dirs) {
  const out = [];
  for (const dir of dirs) {
    if (!fs.existsSync(dir)) continue;
    for (const slug of fs.readdirSync(dir)) {
      const folder = path.join(dir, slug);
      if (!fs.statSync(folder).isDirectory()) continue;
      const p = readProject(folder, slug);
      if (p) out.push(p);
    }
  }
  return out;
}

function readProject(folder, slug) {
  const metaFile = path.join(folder, 'meta.json');
  const meta = fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile, 'utf8')) : {};
  const files = fs.readdirSync(folder).filter(f => LANG_BY_EXT[path.extname(f).toLowerCase()]);
  if (!files.length) return null;

  const found = new Map(); let loc = 0; const classNames = []; let mainCode = '', mainLang = '', mainFile = '';
  for (const f of files) {
    const code = fs.readFileSync(path.join(folder, f), 'utf8');
    const lang = LANG_BY_EXT[path.extname(f).toLowerCase()];
    const a = analyzeCode(code, lang);
    for (const [k, v] of a.found) found.set(k, v);
    loc += a.loc; classNames.push(...a.classNames);
    if (code.length > mainCode.length) { mainCode = code; mainLang = lang; mainFile = f; }
  }
  const skills = toSkillList(found);
  const uniqueClasses = [...new Set(classNames)];
  const summary = meta.summary || leadingComment(mainCode) || synthesizeSummary({ language: mainLang, classNames: uniqueClasses, skills, loc });
  return {
    id: `gdb:${slug}`,
    source: 'onlinegdb',
    title: meta.title || slug.replace(/[-_]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
    url: meta.link || '',
    language: mainLang,
    languages: [...new Set(files.map(f => LANG_BY_EXT[path.extname(f).toLowerCase()]))],
    summary,
    hasDescription: Boolean(meta.summary || leadingComment(mainCode)),
    skills,
    proof: proofLine(skills),
    level: levelFor({ skills, loc, classCount: uniqueClasses.length }),
    loc,
    classes: uniqueClasses.slice(0, 8),
    files,
    preview: { file: mainFile, code: excerpt(mainCode) },
    // Baseline imports have no real edit date (OnlineGDB's export doesn't keep it): show none.
    updatedAt: meta.baseline ? null : (meta.updatedAt || meta.addedAt || fs.statSync(path.join(folder, mainFile)).mtime.toISOString()),
    createdAt: meta.baseline ? null : meta.addedAt,
    baseline: Boolean(meta.baseline),
    described: Boolean(meta.summary),
    sourceKey: meta.sourceKey || '',
    example: Boolean(meta.example),
  };
}

// The most interesting ~40 lines: start at the first class/struct if there is one.
function excerpt(code) {
  const lines = code.replace(/\r/g, '').split('\n');
  let start = lines.findIndex(l => /^\s*(class|struct|template|interface|abstract|public\s+(abstract\s+)?class)\b/.test(l));
  if (start < 0) start = Math.max(0, lines.findIndex(l => l.trim() && !/^\s*(#include|import|using|\/\/|\/\*|\*)/.test(l)));
  return lines.slice(start, start + 40).join('\n');
}

export function slugify(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'project';
}

// Name a project from its code when the user gives none: leading comment, else main class.
export function guessTitle(code, fallback) {
  const c = leadingComment(code);
  if (c) {
    const first = c.split(/[.:\n]/)[0].trim();
    if (first.length >= 4 && first.length <= 60) return first;
  }
  const cls = code.match(/\b(?:class|struct)\s+([A-Z]\w*)/);
  if (cls) return cls[1].replace(/([a-z])([A-Z])/g, '$1 $2');
  return fallback;
}
