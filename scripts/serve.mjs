// Local portfolio server: npm run serve
//   http://localhost:4173/        the portfolio site (docs/)
//   http://localhost:4173/_add    install the "Add to portfolio" bookmark for OnlineGDB
//   POST /api/add                 what that bookmark calls: saves the code and rebuilds
// Listens on 127.0.0.1 only; the API accepts requests only from its own localhost pages.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, ingestSources, quickRebuild } from './lib/ingest.mjs';

const DOCS = path.join(ROOT, 'docs');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const port = Number(process.env.PORT) || 4173;

// The API only takes requests from the localhost pages themselves (the /_receive page).
function sameOrigin(req) {
  const o = req.headers.origin;
  return !o || /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(o);
}

function json(res, code, body) { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(body)); }

async function handleAdd(req, res) {
  let size = 0; const chunks = [];
  for await (const c of req) { size += c.length; if (size > 2_000_000) return json(res, 413, { ok: false, error: 'Project too large' }); chunks.push(c); }
  try {
    const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    const link = typeof body.link === 'string' && /^https:\/\/(www\.)?onlinegdb\.com\/(?!edit\/)\w+$/.test(body.link) ? body.link : undefined;
    const title = typeof body.title === 'string' && body.title.trim() ? body.title.trim().slice(0, 80) : undefined;
    const summary = typeof body.summary === 'string' && body.summary.trim() ? body.summary.trim().slice(0, 400) : undefined;
    const r = ingestSources(Array.isArray(body.files) ? body.files.slice(0, 30) : [], { title, link, summary });
    console.log(`${r.updated ? 'Updated' : 'Added'} "${r.title}" from OnlineGDB`);
    quickRebuild();
    json(res, 200, { ok: true, title: r.title, updated: r.updated });
  } catch (e) { json(res, 400, { ok: false, error: e.message }); }
}

// The bookmark opens /_receive in a small window and hands it the editor's files.
// (Browsers block public sites from calling localhost directly; window messaging is allowed.)
function bookmarklet() {
  const code = `(()=>{if(!window.ide||!ide.editor){alert('Open an OnlineGDB project first.');return}
const p={files:ide.editor.get_files().map(f=>({name:f.name,content:typeof f.content==='string'?f.content:''})),
title:((document.getElementById('project_title')||{}).textContent||'').replace(/Source Code/i,'').trim(),link:location.href.split('?')[0]};
const w=window.open('http://localhost:${port}/_receive','portfolio_add','width=560,height=640');
if(!w){alert('Allow pop-ups for OnlineGDB so the portfolio window can open.');return}
const h=e=>{if(e.origin==='http://localhost:${port}'&&e.data==='portfolio-ready'){w.postMessage(p,e.origin);removeEventListener('message',h)}};
addEventListener('message',h)})()`;
  return 'javascript:' + encodeURIComponent(code.replace(/\n/g, ''));
}

function receivePage() {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Add to portfolio</title><link rel="stylesheet" href="/styles.css">
<style>form{display:grid;gap:14px}form[hidden]{display:none}label{display:grid;gap:6px;font-weight:600;font-size:.9rem}input,textarea{font:inherit;padding:8px 10px;border:1px solid var(--line);border-radius:6px;background:var(--card);color:var(--ink)}button{font:inherit;font-weight:700;padding:10px 16px;border:0;border-radius:6px;background:var(--accent);color:#fff;cursor:pointer}</style></head>
<body><main class="wrap" style="padding-top:28px">
<h2 style="font:600 1.6rem/1.1 var(--serif);margin:0 0 6px">Add to portfolio</h2>
<p id="status" class="section-sub">Waiting for the OnlineGDB tab...</p>
<form id="f" hidden>
<p id="files" class="section-sub" style="margin:0"></p>
<label>Title <input id="title" placeholder="Leave blank to name it automatically" maxlength="80"></label>
<label>What it does, in one sentence (optional) <textarea id="summary" rows="3" maxlength="400"></textarea></label>
<button>Save to portfolio</button>
</form></main>
<script>
let payload=null;
const ok=['https://onlinegdb.com','https://www.onlinegdb.com'];
addEventListener('message',e=>{
  if(!ok.includes(e.origin)||!e.data||!Array.isArray(e.data.files))return;
  payload=e.data;
  document.getElementById('status').textContent='From '+payload.link;
  document.getElementById('files').textContent='Files: '+payload.files.map(f=>f.name).join(', ');
  document.getElementById('title').value=payload.title||'';
  document.getElementById('f').hidden=false;
  document.getElementById('title').focus();
});
if(window.opener)window.opener.postMessage('portfolio-ready','*');
else document.getElementById('status').textContent='Open this from the "+ Add to portfolio" bookmark on an OnlineGDB project.';
document.getElementById('f').addEventListener('submit',async e=>{
  e.preventDefault();
  const btn=e.target.querySelector('button');btn.disabled=true;btn.textContent='Saving...';
  const body={...payload,title:document.getElementById('title').value,summary:document.getElementById('summary').value};
  const r=await fetch('/api/add',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}).then(r=>r.json()).catch(err=>({ok:false,error:err.message}));
  document.getElementById('f').hidden=true;
  document.getElementById('status').innerHTML=r.ok?(r.updated?'Updated':'Added')+': <b></b>. <a href="/" target="_blank">Open portfolio</a>':'Error: <b></b>';
  document.querySelector('#status b').textContent=r.ok?r.title:r.error;
});
</script></body></html>`;
}

function addPage() {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Add to portfolio</title><link rel="stylesheet" href="/styles.css"></head>
<body><main class="wrap" style="padding-top:48px;max-width:720px">
<p class="eyebrow">Local tool, not part of the public site</p>
<h2 style="font:600 2rem/1.1 var(--serif)">One-click OnlineGDB import</h2>
<ol style="line-height:1.8">
<li>Drag this button to your bookmarks bar: <a class="chip c-tools btn" style="text-decoration:none;font-weight:700" href="${bookmarklet()}">+ Add to portfolio</a></li>
<li>Open any project on OnlineGDB: a share link, or one of your saved projects under My Projects.</li>
<li>Click the bookmark. A small window opens: give it a title and a one-line description and press Save. The site at <a href="/">localhost:${port}</a> updates in about a second.</li>
</ol>
<p class="section-sub">Keep <code>npm run serve</code> running while you use it. Clicking it again on the same project with the same title updates the saved copy.</p>
</main></body></html>`;
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/api/add') {
    if (req.method !== 'POST' || !sameOrigin(req)) return json(res, 403, { ok: false, error: 'Not allowed' });
    return handleAdd(req, res);
  }
  if (url.pathname === '/_receive') { res.writeHead(200, { 'Content-Type': TYPES['.html'] }); return res.end(receivePage()); }
  if (url.pathname === '/_add') { res.writeHead(200, { 'Content-Type': TYPES['.html'] }); return res.end(addPage()); }
  const rel = decodeURIComponent(url.pathname).replace(/^\/+/, '') || 'index.html';
  const file = path.join(DOCS, rel);
  if (!file.startsWith(DOCS) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end('Not found'); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(file).pipe(res);
}).listen(port, '127.0.0.1', () => {
  console.log(`Portfolio:          http://localhost:${port}`);
  console.log(`OnlineGDB bookmark: http://localhost:${port}/_add`);
});
