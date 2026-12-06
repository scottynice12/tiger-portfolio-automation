// Daily build: fetch GitHub + OnlineGDB work, analyze it, pick this week's focus, write the site data.
//   node scripts/build.mjs                 normal run
//   node scripts/build.mjs --with-examples include the sample OnlineGDB files (demo only)
//   node scripts/build.mjs --no-trends     skip the live GitHub trend check
//   node scripts/build.mjs --offline       reuse cached GitHub data, no network
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchGithub, topicMomentum } from './lib/github.mjs';
import { readOnlineGdb } from './lib/onlinegdb.mjs';
import { sourceKey } from './lib/ingest.mjs';
import { isoWeek, chooseTrack, pickProjects, spotlightIndex, fit } from './lib/rotation.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = new Set(process.argv.slice(2));
const readJson = (f, d) => fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : d;
const writeJson = (f, v) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(v, null, 2)); };

const profile = readJson(path.join(ROOT, 'config/profile.json'));
const { tracks } = readJson(path.join(ROOT, 'config/tracks.json'));
const week = isoWeek();

console.log(`Building portfolio for ${week.key}`);

// 1. Collect work
let github = [];
const ghCache = path.join(ROOT, 'data/cache/github.json');
if (args.has('--offline')) {
  github = Object.values(readJson(ghCache, {})).map(c => c.project);
} else {
  try { github = await fetchGithub(profile, ghCache); }
  catch (e) { console.warn(`GitHub fetch failed (${e.message}); using cache`); github = Object.values(readJson(ghCache, {})).map(c => c.project); }
}
const gdbDirs = [path.join(ROOT, 'onlinegdb/projects')];
if (args.has('--with-examples')) gdbDirs.push(path.join(ROOT, 'onlinegdb/_examples'));
const hiddenKeys = new Set((profile.onlinegdbExclude || []).map(sourceKey));
const hiddenTitles = new Set((profile.onlinegdbExclude || []).map(n => n.trim().toLowerCase()));
const gdbAll = readOnlineGdb(gdbDirs).filter(p => !hiddenKeys.has(p.sourceKey) && !hiddenTitles.has(p.title.trim().toLowerCase()));

// Curate OnlineGDB for the public page: show Intermediate+ work and anything you described yourself.
// The rest stays synced and is summarised as "practice exercises".
const LEVELS = ['Foundations', 'Intermediate', 'Advanced'];
const minLevel = LEVELS.indexOf(profile.onlinegdbMinLevel || 'Intermediate');
const practice = gdbAll.filter(p => !(p.example || p.described || LEVELS.indexOf(p.level) >= minLevel));
const best = new Map(); // collapse exact duplicate titles (same lab done twice): keep the stronger one
for (const p of gdbAll.filter(p => !practice.includes(p))) {
  const k = p.title.toLowerCase().replace(/\b(online|project|lab)\b/g, '').replace(/[^a-z0-9]/g, '');
  const score = x => x.skills.length + x.loc / 100;
  if (!best.has(k) || score(p) > score(best.get(k))) best.set(k, p);
}
const gdb = [...best.values()];
const practiceFile = path.join(ROOT, 'data/onlinegdb-practice.json');
let practiceInfo = { count: practice.length, languages: [...new Set(practice.map(p => p.language))] };
if (process.env.CI && !practice.length && fs.existsSync(practiceFile)) practiceInfo = readJson(practiceFile);
else if (!process.env.CI) writeJson(practiceFile, practiceInfo);

const projects = [...github, ...gdb].map(p => {
  const o = profile.overrides?.[p.repo || p.title];
  return o ? { ...p, ...o, hasDescription: true } : p;
});
console.log(`  ${github.length} GitHub repos, ${gdb.length} OnlineGDB projects shown (${practice.length} practice exercises kept off the page)`);

// 2. Live industry signal, measured once per week
const trendsFile = path.join(ROOT, 'data/trends.json');
let trends = readJson(trendsFile, {});
if (trends.week !== week.key && !args.has('--no-trends') && !args.has('--offline')) {
  console.log('  measuring GitHub topic activity for each track...');
  const momentum = {};
  for (const t of tracks) {
    try { momentum[t.id] = await topicMomentum(t.trendTopics); }
    catch (e) { console.warn(`  trend check failed for ${t.id}: ${e.message}`); }
  }
  trends = { week: week.key, measuredAt: new Date().toISOString(), momentum };
  // Only lock in the week once every track was measured; otherwise retry on the next run.
  if (Object.keys(momentum).length === tracks.length) writeJson(trendsFile, trends);
}
const momentum = trends.momentum || {};

// 3. Choose the week's track (sticky for the whole week)
const historyFile = path.join(ROOT, 'data/history.json');
const history = readJson(historyFile, []);
const { chosen, ranked } = chooseTrack(tracks, projects, momentum, history, week.key);
if (!history.find(h => h.week === week.key)) {
  history.push({ week: week.key, track: chosen.track.id });
  writeJson(historyFile, history.slice(-52));
}

// 4. Pick projects, spotlight of the day, fresh OnlineGDB work
const featured = pickProjects(projects, chosen.track, { count: profile.projectsPerWeek || 6, pin: profile.pin, freshDays: profile.freshDays });
// Spotlight rotates daily through the strongest picks (skip beginner-level work when there is better).
const strong = featured.filter(p => p.level !== "Foundations");
const spotPool = strong.length >= 2 ? strong : featured;
const spotProject = spotPool[spotlightIndex(spotPool.length)];
const freshCutoff = Date.now() - (profile.freshDays || 14) * 864e5;
// New or edited since the baseline sync, newest first (beginner work included: it shows steady practice).
const fresh = gdbAll.filter(p => !p.baseline && !p.example && p.updatedAt && new Date(p.updatedAt) > freshCutoff)
  .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 6);

// Skill evidence: every skill, and which projects prove it
const evidence = {};
for (const p of projects) for (const s of p.skills) {
  (evidence[s.name] ||= { name: s.name, category: s.category, projects: [] }).projects.push(p.id);
}

const out = {
  generatedAt: new Date().toISOString(),
  week: week.key,
  profile: { name: profile.name, headline: profile.headline, links: profile.links },
  focus: {
    id: chosen.track.id, name: chosen.track.name, pitch: chosen.track.pitch,
    momentum: chosen.momentum, trendMeasuredAt: trends.measuredAt || null,
    trendTopics: chosen.track.trendTopics,
  },
  upcoming: ranked.filter(r => r.track.id !== chosen.track.id).slice(0, 3).map(r => ({ id: r.track.id, name: r.track.name })),
  tracks: tracks.map(t => ({ id: t.id, name: t.name })),
  spotlight: spotProject ? spotProject.id : null,
  featured,
  fresh,
  all: projects
    .map(p => ({ ...p, tracks: tracks.filter(t => fit(p, t) >= 3).map(t => t.id) }))
    .sort((a, b) => (new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0)) || (LEVELS.indexOf(b.level) - LEVELS.indexOf(a.level))),
  practice: practiceInfo,
  skills: Object.values(evidence).sort((a, b) => b.projects.length - a.projects.length),
};

writeJson(path.join(ROOT, 'data/portfolio.json'), out);

// Which OnlineGDB projects go to GitHub. "listed" (default) = only what the site lists; the rest
// (beginner labs, hidden projects) stays on this computer. Written into a block in .gitignore.
if (!process.env.CI) {
  const mode = profile.publishOnlinegdb || 'listed';
  const keep = mode === 'all' ? null : mode === 'none' ? [] : gdb.filter(p => !p.example).map(p => p.id.replace(/^gdb:/, ''));
  const block = keep === null ? '' : ['# >>> generated by build.mjs: OnlineGDB projects published to GitHub (publishOnlinegdb: "' + mode + '")',
    'onlinegdb/projects/*', ...keep.sort().map(k => '!onlinegdb/projects/' + k + '/'), '# <<< end generated'].join('\n') + '\n';
  const gi = path.join(ROOT, '.gitignore');
  const current = fs.existsSync(gi) ? fs.readFileSync(gi, 'utf8') : '';
  const stripped = current.replace(/# >>> generated by build\.mjs[\s\S]*?# <<< end generated\n?/, '');
  const next = stripped.trimEnd() + '\n\n' + block;
  if (next !== current) fs.writeFileSync(gi, next);
}
fs.writeFileSync(path.join(ROOT, 'docs/data.js'), `window.PORTFOLIO = ${JSON.stringify(out)};\n`);
console.log(`  focus: ${chosen.track.name} (${featured.length} projects, ${fresh.length} fresh from OnlineGDB)`);
console.log('Done: docs/index.html is ready.');
