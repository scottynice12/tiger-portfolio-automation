// Picks this week's industry focus and the projects that best prove it.

export function isoWeek(date = new Date()) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((d - yearStart) / 864e5 + 1) / 7);
  return { year: d.getUTCFullYear(), week, key: `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}` };
}

// How well one project fits one track (0 = not at all).
export function fit(project, track) {
  const s = track.signals;
  const text = `${project.title} ${project.summary} ${(project.languages || []).join(' ')}`.toLowerCase();
  const names = new Set(project.skills.map(k => k.name));
  let score = 0;
  for (const lang of project.languages || [project.language]) score += (s.languages[lang] || 0) * (lang === project.language ? 2 : 0.5);
  for (const kw of s.keywords) if (text.includes(kw)) score += 1.2;
  for (const sk of s.skills) if (names.has(sk)) score += 1.5;
  return score;
}

// Quality signals independent of the track: is there something real to show?
export function quality(p) {
  const ageDays = (Date.now() - new Date(p.updatedAt)) / 864e5;
  return (p.hasDescription ? 2 : 0)
    + Math.min(p.skills.length, 10) * 0.35
    + ({ Advanced: 2.5, Intermediate: 1.2, Foundations: 0 }[p.level] || 0)
    + Math.min(p.stars || 0, 10) * 0.2
    + (ageDays < 30 ? 1.5 : ageDays < 120 ? 0.7 : 0)
    - (p.example ? 1 : 0);
}

export function chooseTrack(tracks, projects, momentum, history, weekKey) {
  const prior = history.find(h => h.week === weekKey);
  const recent = history.filter(h => h.week !== weekKey).slice(-2).map(h => h.track);
  const ranked = tracks.map(t => {
    const fits = projects.map(p => fit(p, t)).filter(x => x >= 3).length;
    const m = momentum[t.id]?.change ?? 0;
    const coverage = Math.min(fits / 4, 1);                   // need enough real work to show
    const trend = 1 + Math.max(-0.3, Math.min(0.3, m));      // live signal, capped
    const fresh = recent.includes(t.id) ? 0.35 : 1;          // don't repeat back to back
    return { track: t, fits, score: t.demand * trend * (0.3 + 0.7 * coverage) * fresh, momentum: m };
  }).sort((a, b) => b.score - a.score);
  if (prior) return { chosen: ranked.find(r => r.track.id === prior.track) || ranked[0], ranked, reused: true };
  return { chosen: ranked[0], ranked, reused: false };
}

export function pickProjects(projects, track, { count, pin = [], freshDays }) {
  const scored = projects.map(p => ({ p, f: fit(p, track), q: quality(p) }))
    .filter(x => x.f >= 3 || pin.includes(x.p.repo || x.p.title))
    .sort((a, b) => (b.f * 1.4 + b.q) - (a.f * 1.4 + a.q));
  const picks = [];
  const add = x => { if (x && !picks.includes(x) && picks.length < count) picks.push(x); };
  for (const x of scored) if (pin.includes(x.p.repo || x.p.title)) add(x);
  // Always show OnlineGDB practice work when it fits: it's where the OOP depth is.
  scored.filter(x => x.p.source === 'onlinegdb' && x.f >= 3).slice(0, 2).forEach(add);
  scored.forEach(add);
  return picks.map(x => ({ ...x.p, fit: +x.f.toFixed(2) }));
}

// Rotate the daily spotlight through the week's picks.
export function spotlightIndex(n, date = new Date()) {
  const day = (date.getUTCDay() + 6) % 7; // Monday = 0
  return n ? day % n : -1;
}
