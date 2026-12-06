(function () {
  const D = window.PORTFOLIO;
  if (!D) { document.body.innerHTML = '<p style="padding:2rem">No data yet: run <code>npm run build</code>.</p>'; return; }

  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const byId = Object.fromEntries(D.all.map(p => [p.id, p]));
  const fmtDate = s => new Date(s).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  const CATS = ['OOP & Design', 'SQL & Data', 'Data Structures & Algorithms', 'Language Features', 'Frameworks & Tools', 'Engineering Practices'];
  const CAT_CLASS = { 'OOP & Design': 'c-oop', 'SQL & Data': 'c-sql', 'Data Structures & Algorithms': 'c-dsa', 'Language Features': 'c-lang', 'Frameworks & Tools': 'c-tools', 'Engineering Practices': 'c-eng' };

  // Header
  document.title = `${D.profile.name}: Portfolio`;
  $('name').textContent = D.profile.name;
  $('headline').textContent = D.profile.headline;
  $('links').innerHTML = Object.entries(D.profile.links || {}).map(([k, v]) => `<a href="${esc(v)}" rel="noopener">${esc(k[0].toUpperCase() + k.slice(1))}</a>`).join('');

  // Weekly focus
  $('week').textContent = `Week ${D.week.split('-W')[1]}`;
  $('focus-name').textContent = D.focus.name;
  $('focus-pitch').textContent = D.focus.pitch;
  if (D.focus.trendMeasuredAt && D.focus.momentum) {
    const pct = Math.round(D.focus.momentum * 100);
    $('focus-trend').textContent = `New public GitHub projects in ${D.focus.trendTopics.join(', ')} are ${pct >= 0 ? 'up' : 'down'} ${Math.abs(pct)}% on last week.`;
  } else $('focus-trend').remove();

  // Cards
  function skillGroups(p, limit) {
    const groups = CATS.map(c => [c, p.skills.filter(s => s.category === c)]).filter(([, s]) => s.length);
    return groups.map(([c, s]) => `
      <div class="sg"><span class="sg-h">${esc(c)}</span>
        ${s.slice(0, limit).map(x => `<span class="chip ${CAT_CLASS[c]}">${esc(x.name)}</span>`).join('')}
      </div>`).join('');
  }
  function sourceBadge(p) {
    return p.source === 'onlinegdb' ? '<span class="src gdb">OnlineGDB</span>' : '<span class="src gh">GitHub</span>';
  }
  function linksFor(p) {
    const out = [];
    if (p.url) out.push(`<a href="${esc(p.url)}" rel="noopener">${p.source === 'github' ? 'View code' : 'Run on OnlineGDB'}</a>`);
    if (p.homepage) out.push(`<a href="${esc(p.homepage)}" rel="noopener">Live demo</a>`);
    return out.join('');
  }
  function card(p, big) {
    const langs = [...new Set([p.language, ...(p.languages || [])])].filter(Boolean).slice(0, 3).join(' · ');
    const code = p.preview?.code ? `
      <details class="code"><summary>Peek at the code <span>${esc(p.preview.file)}</span></summary><pre><code>${esc(p.preview.code)}</code></pre></details>` : '';
    return `
      <article class="card${big ? ' big' : ''}" id="${esc(p.id)}">
        <div class="meta">${sourceBadge(p)}<span>${esc(langs)}</span><span class="lvl lvl-${esc(p.level)}">${esc(p.level)}</span>${p.example ? '<span class="ex">Example</span>' : ''}</div>
        <h4>${esc(p.title)}</h4>
        <p class="what"><b>What it is.</b> ${esc(p.summary || 'No description yet.')}</p>
        ${p.proof ? `<p class="proof"><b>What it shows.</b> ${esc(p.proof)}</p>` : ''}
        <div class="skills">${skillGroups(p, big ? 8 : 5)}</div>
        ${code}
        <div class="foot-links">${linksFor(p)}${p.updatedAt ? `<span class="date">Updated ${fmtDate(p.updatedAt)}</span>` : ""}</div>
      </article>`;
  }

  const spot = D.featured.find(p => p.id === D.spotlight);
  if (spot) $('spotlight').innerHTML = card(spot, true); else $('spot-section').remove();
  $('featured').innerHTML = D.featured.filter(p => p !== spot).map(p => card(p)).join('');
  if (D.fresh.length) $('fresh').innerHTML = D.fresh.map(p => card(p)).join(''); else $('fresh-section').remove();

  // Skills with evidence
  let activeSkill = '';
  $('skills').innerHTML = CATS.map(c => {
    const list = D.skills.filter(s => s.category === c);
    if (!list.length) return '';
    return `<div class="skill-row"><h5>${esc(c)}</h5><div>${list.map(s =>
      `<button class="chip ${CAT_CLASS[c]} btn" data-skill="${esc(s.name)}" aria-pressed="false">${esc(s.name)} <span class="n">${s.projects.length}</span></button>`).join('')}</div></div>`;
  }).join('');
  $('skills').addEventListener('click', e => {
    const b = e.target.closest('button[data-skill]');
    if (!b) return;
    activeSkill = activeSkill === b.dataset.skill ? '' : b.dataset.skill;
    document.querySelectorAll('#skills button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.skill === activeSkill)));
    renderAll();
    if (activeSkill) $('all-h').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // All projects
  const sel = $('track-filter');
  sel.innerHTML += D.tracks.map(t => `<option value="${esc(t.id)}">${esc(t.name)}</option>`).join('');
  sel.addEventListener('change', renderAll);
  function renderAll() {
    const t = sel.value;
    const list = D.all.filter(p => (!t || p.tracks.includes(t)) && (!activeSkill || p.skills.some(s => s.name === activeSkill)));
    $('all-note').textContent = `${list.length} project${list.length === 1 ? '' : 's'}${activeSkill ? ` using ${activeSkill}` : ''}${t ? ` in ${sel.selectedOptions[0].text}` : ''}.${D.practice && D.practice.count && !activeSkill && !t ? ` Plus ${D.practice.count} smaller practice exercises on OnlineGDB (${D.practice.languages.join(", ")}), synced but not listed.` : ''}`;
    $('all').innerHTML = list.map(p => `
      <li>
        <div class="li-main">
          <div class="li-title">${sourceBadge(p)}<a href="${esc(p.url || '#' + p.id)}" rel="noopener">${esc(p.title)}</a><span class="li-lang">${esc(p.language)}</span></div>
          <p>${esc(p.summary || p.proof || '')}</p>
        </div>
        <span class="lvl lvl-${esc(p.level)}">${esc(p.level)}</span>
      </li>`).join('');
  }
  renderAll();

  $('updated').textContent = `Last refreshed ${new Date(D.generatedAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}. Also strong in: ${D.upcoming.map(u => u.name).join(', ')}.`;
})();
