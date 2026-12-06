// Fetches public repos, their README and a sample of their source code.
// Results are cached by each repo's last push, so daily runs only re-read changed repos.
import fs from 'node:fs';
import path from 'node:path';
import { analyzeCode, analyzeText, toSkillList, levelFor, proofLine, LANG_BY_EXT } from './analyze.mjs';

const API = 'https://api.github.com';
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';
const headers = { 'User-Agent': 'tiger-portfolio-automation', Accept: 'application/vnd.github+json', ...(token ? { Authorization: `Bearer ${token}` } : {}) };

async function gh(url) {
  const res = await fetch(url.startsWith('http') ? url : API + url, { headers });
  if (!res.ok) throw new Error(`GitHub ${res.status} for ${url}: ${(await res.text()).slice(0, 160)}`);
  return res.json();
}
async function raw(owner, repo, branch, file) {
  const res = await fetch(`https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${file.split('/').map(encodeURIComponent).join('/')}`);
  return res.ok ? res.text() : '';
}

const SKIP_DIR = /(^|\/)(node_modules|vendor|dist|build|\.next|venv|\.venv|__pycache__|lib\/external|third_party)\//;

export async function fetchGithub(profile, cacheFile) {
  const user = profile.githubUser;
  if (!user) return [];
  const cache = fs.existsSync(cacheFile) ? JSON.parse(fs.readFileSync(cacheFile, 'utf8')) : {};
  const repos = [];
  for (let page = 1; page < 10; page++) {
    const batch = await gh(`/users/${user}/repos?per_page=100&page=${page}&sort=pushed`);
    repos.push(...batch);
    if (batch.length < 100) break;
  }
  const exclude = new Set((profile.exclude || []).map(s => s.toLowerCase()));
  const out = [];
  for (const r of repos) {
    if (r.fork || r.archived || exclude.has(r.name.toLowerCase())) continue;
    const hit = cache[r.name];
    if (hit && hit.pushedAt === r.pushed_at) { out.push(hit.project); continue; }
    try {
      const project = await analyzeRepo(r, user);
      cache[r.name] = { pushedAt: r.pushed_at, project };
      out.push(project);
      process.stdout.write(`  analyzed ${r.name}\n`);
    } catch (e) {
      console.warn(`  skipped ${r.name}: ${e.message}`);
      if (hit) out.push(hit.project);
    }
  }
  fs.mkdirSync(path.dirname(cacheFile), { recursive: true });
  fs.writeFileSync(cacheFile, JSON.stringify(cache, null, 1));
  return out;
}

async function analyzeRepo(r, user) {
  const branch = r.default_branch;
  const [languages, tree] = await Promise.all([
    gh(r.languages_url).catch(() => ({})),
    gh(`/repos/${user}/${r.name}/git/trees/${branch}?recursive=1`).catch(() => ({ tree: [] })),
  ]);
  const files = (tree.tree || []).filter(f => f.type === 'blob');
  const readmePath = files.find(f => /^readme(\.md|\.txt)?$/i.test(f.path))?.path;
  const readme = readmePath ? await raw(user, r.name, branch, readmePath) : '';
  const hasCI = files.some(f => f.path.startsWith('.github/workflows/'));

  // Read the biggest few source files: that is where the real design shows.
  const sources = files
    .filter(f => LANG_BY_EXT[path.extname(f.path).toLowerCase()] && !SKIP_DIR.test(f.path + '/') && f.size < 200_000)
    .sort((a, b) => b.size - a.size).slice(0, 4);
  const codeSkills = new Map();
  let loc = 0; const classNames = [];
  for (const f of sources) {
    const lang = LANG_BY_EXT[path.extname(f.path).toLowerCase()];
    const code = await raw(user, r.name, branch, f.path);
    const a = analyzeCode(code, lang);
    for (const [k, v] of a.found) codeSkills.set(k, v);
    loc += a.loc; classNames.push(...a.classNames);
  }
  const text = [r.name.replace(/[-_]/g, ' '), r.description, (r.topics || []).join(' '), readme.slice(0, 6000), hasCI ? '.github/workflows' : ''].join('\n');
  const skills = toSkillList(codeSkills, analyzeText(text));
  const langs = Object.keys(languages);
  return {
    id: `gh:${r.name}`,
    source: 'github',
    title: prettyName(r.name),
    repo: r.name,
    url: r.html_url,
    homepage: r.homepage || (r.has_pages ? `https://${user}.github.io/${r.name}/` : ''),
    language: r.language || langs[0] || 'Other',
    languages: langs,
    summary: r.description || firstParagraph(readme),
    hasDescription: Boolean(r.description),
    skills,
    proof: proofLine(skills),
    level: levelFor({ skills, loc, classCount: new Set(classNames).size }),
    loc,
    stars: r.stargazers_count,
    updatedAt: r.pushed_at,
    createdAt: r.created_at,
  };
}

function prettyName(name) {
  return name.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim()
    .replace(/\b([a-z])/g, (m, c) => c.toUpperCase()).replace(/\bCpp\b/, 'C++').replace(/\bApi\b/, 'API').replace(/\bCli\b/, 'CLI').replace(/\bAi\b/, 'AI');
}
function firstParagraph(md) {
  const p = md.replace(/^#.*$/gm, '').replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/<[^>]+>/g, '')
    .split(/\n\s*\n/).map(s => s.trim()).find(s => s.length > 30 && !s.startsWith('```'));
  return p ? p.replace(/\s+/g, ' ').slice(0, 300) : '';
}

// Live market signal: how many new public repos used each topic this week vs. last week.
export async function topicMomentum(topics) {
  const day = 864e5, now = Date.now();
  const d = t => new Date(t).toISOString().slice(0, 10);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  // Search allows 30 requests/min with a token, 10 without.
  const count = async q => {
    for (let attempt = 0; attempt < 3; attempt++) {
      await sleep(token ? 2200 : 6500);
      try { return (await gh(`/search/repositories?q=${encodeURIComponent(q)}&per_page=1`)).total_count; }
      catch (e) { if (!/ 40[39] | 429 /.test(e.message) || attempt === 2) throw e; await sleep(61_000); }
    }
  };
  // Two full 7-day windows ending yesterday, so a half-finished today never skews it.
  let thisWeek = 0, lastWeek = 0;
  for (const t of topics) {
    thisWeek += await count(`topic:${t} created:${d(now - 7 * day)}..${d(now - 1 * day)}`);
    lastWeek += await count(`topic:${t} created:${d(now - 14 * day)}..${d(now - 8 * day)}`);
  }
  return { thisWeek, lastWeek, change: lastWeek ? (thisWeek - lastWeek) / lastWeek : 0 };
}
