# Tiger Portfolio Automation

**A self-updating developer portfolio.** It pulls my GitHub repos and OnlineGDB projects, reads the
code to find the skills each project actually uses, explains them in plain English, and rotates the
featured projects every week toward the area employers are hiring for most.

Built with Node.js and zero dependencies: no frameworks, no AI services, no build step.

**Live site: https://scottynice12.github.io/tiger-portfolio-automation/**

---

## What it does

- **Collects my work automatically.** Public GitHub repos come from the GitHub REST API. OnlineGDB
  projects (140+) come from a weekly export, and the system recognizes new, edited and renamed projects so
  nothing is ever duplicated.
- **Explains every project.** Rule-based analysis reads the source code and detects skills: object-oriented
  design (inheritance, polymorphism, interfaces, generics), data structures and algorithms (linked lists,
  hash maps, recursion, binary search), SQL (joins, window functions, CTEs) and frameworks. Each project
  gets a "What it is" and a "What it shows" written for recruiters.
- **Picks a weekly focus.** Eight industry areas are scored by hiring demand, **live GitHub activity
  trends** (new projects per topic, this week vs. last week) and how much of my work fits. The winner
  sets that week's 6 featured projects, and the same area never repeats back to back.
- **Spotlights a project daily**, rotating through the strongest picks.
- **Curates itself.** Beginner exercises are summarized instead of listed, generic names like `18.1`
  are renamed from the code's own classes, and duplicate versions of the same project collapse into the best one.

## How it works

```
GitHub API ──────┐
                 ├──> analyze code ──> score industry areas ──> pick projects ──> static site (docs/)
OnlineGDB zip ───┘    (skills, level,    (demand x live trend     (fit + quality,
                       summaries)          x fit x freshness)       daily spotlight)
```

| Part | File |
|---|---|
| Skill detection and summaries | `scripts/lib/analyze.mjs` |
| GitHub collection (cached by last push) | `scripts/lib/github.mjs` |
| Weekly focus and project selection | `scripts/lib/rotation.mjs` |
| OnlineGDB zip reader and change detection | `scripts/lib/zipread.mjs`, `scripts/lib/zipsync.mjs`, `scripts/lib/ingest.mjs` |
| Build | `scripts/build.mjs` |
| Site | `docs/` (plain HTML, CSS and JavaScript) |
| Industry areas | `config/tracks.json` |

## Run it

```powershell
npm run serve        # site at http://localhost:4173
npm run build        # full refresh (GitHub, OnlineGDB, trends)
npm run sync         # import OnlineGDB's "Download All" zip from Downloads
npm run weekly       # open OnlineGDB in Edge and auto-import the download
```

A Windows scheduled task runs `npm run weekly` every Sunday at 7:00 PM: one click on OnlineGDB's
"Download All", and new, edited and renamed projects are imported, the site is rebuilt, and the
changes are committed and pushed to GitHub automatically. A GitHub Action (`.github/workflows/daily.yml`)
also rebuilds the published site every day.

**Full walkthrough, every command and every setting: [explanation.md](explanation.md).**

## Tech

Node.js (ES modules, built-in `fetch`, `zlib` and `http` only) · GitHub REST API · vanilla HTML/CSS/JS ·
GitHub Actions · GitHub Pages · Windows Task Scheduler
