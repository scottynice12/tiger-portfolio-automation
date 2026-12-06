// Best-effort reader for OnlineGDB share links (onlinegdb.com/xxxx).
// OnlineGDB has no public API, so this looks for the code embedded in the shared page.
// Returns { code, ext } or null.
const EXT = { cpp: '.cpp', 'c++': '.cpp', cpp17: '.cpp', cpp20: '.cpp', c: '.c', java: '.java', python: '.py', python3: '.py', csharp: '.cs', javascript: '.js', typescript: '.ts', go: '.go', rust: '.rs', kotlin: '.kt' };

export async function fetchShared(url) {
  let html;
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 tiger-portfolio-automation' }, redirect: 'follow' });
    if (!res.ok) return null;
    html = await res.text();
  } catch { return null; }

  const lang = (html.match(/["']?(?:lang|language)["']?\s*[:=]\s*["']([\w+#]+)["']/i)?.[1] || '').toLowerCase();
  const ext = EXT[lang] || guessExt(html);
  const candidates = [
    html.match(/<textarea[^>]*>([\s\S]*?)<\/textarea>/i)?.[1],
    html.match(/<div[^>]+id=["']editor[^"']*["'][^>]*>([\s\S]*?)<\/div>/i)?.[1],
    jsonString(html, /["'](?:src|source|code)["']\s*:\s*("(?:[^"\\]|\\.)*")/),
    jsonString(html, /editor\.setValue\(\s*("(?:[^"\\]|\\.)*")/),
  ].filter(Boolean).map(decode).filter(c => c.trim().length > 20);
  if (!candidates.length) return null;
  const code = candidates.sort((a, b) => b.length - a.length)[0];
  return { code, ext: ext || guessExt(code) || '.cpp' };
}

function jsonString(html, re) { const m = html.match(re); try { return m ? JSON.parse(m[1]) : null; } catch { return null; } }
function decode(s) { return s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&amp;/g, '&'); }
function guessExt(code) {
  if (/#include\s*<iostream>|std::/.test(code)) return '.cpp';
  if (/public\s+static\s+void\s+main/.test(code)) return '.java';
  if (/^\s*def\s+\w+\(|print\(/m.test(code)) return '.py';
  if (/#include\s*<stdio\.h>/.test(code)) return '.c';
  return '';
}
