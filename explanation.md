# Tiger Portfolio Automation: The Complete Guide

This guide explains everything about Tiger Portfolio Automation: what it is, how to run it on your
computer, how the Sunday sync works, every command, every setting, and what to do when something
goes wrong. Read it top to bottom once; after that, use the **Command cheat sheet** near the end.

---

## Contents

1. [What this project does](#1-what-this-project-does)
2. [What's in the folder](#2-whats-in-the-folder)
3. [One-time setup](#3-one-time-setup)
4. [Opening a terminal in the project](#4-opening-a-terminal-in-the-project)
5. [Running the site on localhost](#5-running-the-site-on-localhost)
6. [Refreshing your GitHub projects](#6-refreshing-your-github-projects)
7. [The Sunday OnlineGDB sync](#7-the-sunday-onlinegdb-sync)
8. [Adding one OnlineGDB project at a time](#8-adding-one-onlinegdb-project-at-a-time)
9. [How skills are detected](#9-how-skills-are-detected)
10. [How the weekly focus is chosen](#10-how-the-weekly-focus-is-chosen)
11. [What recruiters see on the page](#11-what-recruiters-see-on-the-page)
12. [Customizing: every setting explained](#12-customizing-every-setting-explained)
13. [Managing the Sunday scheduled task](#13-managing-the-sunday-scheduled-task)
14. [Troubleshooting](#14-troubleshooting)
15. [Command cheat sheet](#15-command-cheat-sheet)
16. [Publishing to GitHub (next step)](#16-publishing-to-github-next-step)

---

## 1. What this project does

Tiger Portfolio Automation is a portfolio website that keeps itself up to date. Recruiters see your
best coding work, what each project is, and which skills it proves, without you editing the page by hand.

It does four jobs:

| Job | How often | What happens |
|---|---|---|
| **Collect your work** | Whenever you build or sync | Reads your public GitHub repos and your OnlineGDB projects. |
| **Explain each project** | Every build | Reads the actual source code and lists the skills it uses (inheritance, linked lists, SQL joins, REST APIs, and so on), then writes a plain-English "What it is" and "What it shows". |
| **Pick a weekly focus** | Once per week | Chooses one of 8 industry areas (for example Backend Services & APIs, or AI & LLM Applications) and features the 6 projects that fit it best. |
| **Spotlight a project** | Every day | Rotates one strong project into the "Spotlight today" slot. |

There is **no AI service** inside the project. Skill detection is ordinary code (pattern rules),
so it runs free, offline and the same way every time. It only needs Node.js.

---

## 2. What's in the folder

```
tiger-portfolio-automation/
├── explanation.md          <- this guide
├── README.md               <- short overview (shown on GitHub)
├── package.json            <- the list of npm commands
├── config/
│   ├── profile.json        <- your name, headline, what to hide, what to pin
│   └── tracks.json         <- the 8 industry areas and how in-demand each one is
├── onlinegdb/
│   ├── projects/           <- every imported OnlineGDB project (code + meta.json)
│   └── _examples/          <- two sample projects, only used by "npm run demo"
├── docs/                   <- the website itself (index.html, app.js, styles.css, data.js)
├── data/
│   ├── portfolio.json      <- everything the site shows, produced by each build
│   ├── cache/github.json   <- saved GitHub analysis, so unchanged repos aren't re-read
│   ├── trends.json         <- this week's GitHub activity measurements
│   ├── history.json        <- which focus was picked each week (avoids repeats)
│   └── sync-state.json     <- when the last OnlineGDB sync happened
├── scripts/                <- the code that does the work (see below)
└── .github/workflows/daily.yml  <- daily auto-refresh, used once the project is on GitHub
```

The scripts, in plain words:

| File | What it does |
|---|---|
| `scripts/build.mjs` | The main build: collects everything, picks the weekly focus, writes the site's data. |
| `scripts/serve.mjs` | Runs the website on your computer at http://localhost:4173. |
| `scripts/sync.mjs` | Imports OnlineGDB's "Download All" zip. |
| `scripts/weekly.mjs` | What the Sunday task runs: opens Edge to My Projects and watches Downloads. |
| `scripts/watch.mjs` | Watches your Downloads folder and imports OnlineGDB files and zips as they arrive. |
| `scripts/add.mjs` | Adds one file or folder by hand. |
| `scripts/lib/analyze.mjs` | The skill-detection rules. |
| `scripts/lib/github.mjs` | Talks to GitHub. |
| `scripts/lib/rotation.mjs` | The weekly-focus and project-picking logic. |
| `scripts/lib/zipsync.mjs`, `zipread.mjs` | Read the OnlineGDB zip and spot new or changed projects. |
| `scripts/lib/ingest.mjs` | Saves a project into `onlinegdb/projects/` without duplicating it. |

---

## 3. One-time setup

You already have all of this, but here it is for a fresh computer.

1. **Node.js 20 or newer.** Check it in a terminal:
   ```powershell
   node --version
   ```
   If it says `v20` or higher (you have `v26`), you're set. Otherwise install it from nodejs.org.
2. **GitHub CLI (optional, recommended).** It lets builds use your GitHub login for faster, higher-limit
   requests. Check it:
   ```powershell
   gh auth status
   ```
3. **Nothing to install inside the project.** It has zero dependencies, so there's no `npm install` step.

---

## 4. Opening a terminal in the project

Every command in this guide runs **inside the `tiger-portfolio-automation` folder**.

- **Easiest:** in File Explorer, right-click the `tiger-portfolio-automation` folder and choose
  **Open in Terminal**.
- **Or** open PowerShell and `cd` into the folder:
  ```powershell
  cd "path\to\tiger-portfolio-automation"
  ```

You'll know you're in the right place when this command lists `package.json`:
```powershell
dir package.json
```

> **Where the folder lives right now:** in a folder the Claude app made for this chat session.
> Deleting that session deletes the folder too. Before relying on it long-term, keep it somewhere
> permanent (for example `Documents\tiger-portfolio-automation`) or push it to GitHub (section 16).
> If you move it, update the Sunday task too (section 13).

---

## 5. Running the site on localhost

"Localhost" means the website runs on your own computer and only you can see it. It's how you check
everything before publishing.

**Start it:**
```powershell
npm run serve
```
You'll see:
```
Portfolio:          http://localhost:4173
OnlineGDB bookmark: http://localhost:4173/_add
```
Open **http://localhost:4173** in Edge. That's the page recruiters will eventually see.

**Keep the terminal open** while you use the site. Closing it (or pressing **Ctrl+C**) stops the site.

**Port already in use?** If something else is using 4173, pick another port:
```powershell
$env:PORT = 5000; npm run serve
```
Then open http://localhost:5000.

**The site doesn't change by itself while it's open.** It shows whatever the last build produced.
After a build or sync, just **refresh the page** (F5).

---

## 6. Refreshing your GitHub projects

Locally, GitHub data refreshes **when you run a build**. (Once the project is on GitHub, a daily
GitHub Action does this for you; see section 16.)

**Full refresh** (recommended once a week, or after you push new repos):
```powershell
$env:GITHUB_TOKEN = gh auth token; npm run build
```
- `$env:GITHUB_TOKEN = gh auth token` borrows your GitHub CLI login for this terminal window only,
  so GitHub allows many more requests. It isn't saved anywhere.
- Without the token, `npm run build` still works but is slower and can hit GitHub's limit of
  60 requests an hour.
- The first build of a week also measures GitHub activity trends (section 10). That adds about
  2 minutes; later builds that week reuse it.

**Fast rebuild** (no internet, about one second; uses saved GitHub data):
```powershell
npm run build:fast
```
Use this after changing a setting in `config/` to see the result immediately.

What a build prints:
```
Building portfolio for 2026-W49
  29 GitHub repos, 23 OnlineGDB projects shown (113 practice exercises kept off the page)
  focus: Backend Services & APIs (6 projects, 1 fresh from OnlineGDB)
Done: docs/index.html is ready.
```

**Repos that are skipped automatically:** forks, archived repos, and anything listed in `exclude`
(section 12). Your personal gift and card pages are already listed there.

---

## 7. The Sunday OnlineGDB sync

OnlineGDB has no public API, and your project list is only visible while you're logged in, so
nothing can read your account by itself. Instead, the weekly sync uses OnlineGDB's own
**Download All** button, which exports every project as one zip.

### 7.1 What happens every Sunday at 7:00 PM (automatic)

A Windows scheduled task named **Tiger Portfolio Automation weekly sync** runs by itself:

1. **Edge opens** to https://www.onlinegdb.com/myfiles (your My Projects page).
2. **A small black terminal window opens.** It says:
   ```
   Tiger Portfolio Automation: weekly sync
   1. OnlineGDB "My Projects" is opening in Edge.
   2. Click "Download All". That's it: this window imports it, rebuilds your portfolio and pushes it to GitHub.
   ```
   Before Edge opens, it quietly pulls the latest daily-refresh commits from GitHub.
3. **You click "Download All"** on the My Projects page. That's your only step.
4. Within a few seconds the window shows what changed, for example:
   ```
   Synced onlinegdb_all_projects_2026-12-13_19_02_10.zip: 2 new, 1 updated, 1 renamed, 137 unchanged
     + Hash Map Word Counter (Java)
     + Stack Calculator
     ~ Graph Representations
     > BST Validity Checker -> Binary Search Tree Validator
   Pushing to GitHub...
   Pushed. The live site updates in about a minute.
   ```
   The site rebuilds, the changes are **committed and pushed to GitHub automatically**, and the live
   site updates a minute later. Refresh http://localhost:4173 to see it locally.
5. The window **closes by itself after 30 minutes.** You can also close it any time.

### 7.2 What counts as new, updated or unchanged

- **New:** a project name the system hasn't seen before.
- **Updated:** a project you've seen before whose code changed. Your custom title and description are kept.
- **Renamed:** a project you renamed on OnlineGDB. It keeps its place and takes the new name.
- **Unchanged:** identical code. Nothing happens.

Projects are recognized by their OnlineGDB name **and** by their code, so none of these create duplicates:

- renaming a project,
- editing a project,
- **renaming and editing the same project in one week.** The sync notices the old name is gone from
  the download and compares the new project's code with it. If most of the code matches, it's the
  same project: the old copy is updated and renamed.
- importing the same code twice.

Only a project you rename **and** rewrite almost completely counts as new. Then the old copy stays
too: delete its folder in `onlinegdb/projects/` if you don't want it.

**Fresh from OnlineGDB:** projects added or edited in the last 14 days appear in that section of the site.
(The very first sync, on December 6, 2026, imported 141 projects as a starting baseline, so those
don't count as fresh. OnlineGDB's export doesn't record real edit dates, only the export time.)

### 7.3 Running the Sunday routine yourself, any day

You never have to wait for Sunday. Pick whichever is easiest:

**Option A: the whole routine** (opens Edge plus the sync window):
```powershell
npm run weekly
```

**Option B: you already clicked Download All**, so just import the newest zip in Downloads:
```powershell
npm run sync
```

**Option C: import a specific zip:**
```powershell
npm run sync -- "C:\Users\scott\Downloads\onlinegdb_all_projects_2026-12-07_04_23_54.zip"
```

**Option D: no terminal.** Open **Task Scheduler**, find **Tiger Portfolio Automation weekly sync**,
right-click it, choose **Run**.

### 7.4 "What if...?"

| Situation | What happens |
|---|---|
| **Nothing new this week** | Ignore it or close Edge. The window closes after 30 minutes and nothing changes. Clicking Download All anyway is harmless: it reports 0 new, 0 updated. |
| **Your PC was off or asleep at 7 PM** | The task runs the next time your computer is on (it's set to "run as soon as possible after a missed start"). |
| **You were away and the window closed** | Run `npm run weekly` or `npm run sync` whenever you're back. |
| **You skipped several weeks** | Nothing is lost. The next Download All contains every project, so one sync catches up on everything. |
| **Old zips piling up in Downloads** | Delete them whenever you like. The portfolio keeps its own copy of your code. |
| **A project you don't want shown** | Add its OnlineGDB name to `onlinegdbExclude` (section 12). "Noah" is already there. |
| **You edited a beginner-level project** | It's updated on your computer, but it stays in the practice count and isn't pushed, until it's Intermediate or above. |
| **You're offline when it pushes** | The sync is saved in a local commit. Run `git push` when you're back online. |
| **You don't want it to push** | Set `"autoPush": false` in `config/profile.json`, then push yourself (section 16). |

---

## 8. Adding one OnlineGDB project at a time

For a single project mid-week, you have three options.

### 8.1 The one-click bookmark (fastest)

One-time setup:
1. Start the site: `npm run serve`.
2. Open **http://localhost:4173/_add** in Edge.
3. Drag the **+ Add to portfolio** button to your favorites bar. (Press **Ctrl+Shift+B** if the
   favorites bar is hidden.)

Each time:
1. Open any project on OnlineGDB: one of yours, or a share link.
2. Click **+ Add to portfolio** in your favorites bar.
3. A small window opens. Type a title and one sentence about what it does, then click **Save to portfolio**.
4. Refresh the site. It's there.

Notes:
- `npm run serve` must be running.
- If nothing opens, Edge blocked the pop-up: click the blocked-pop-up icon in the address bar and
  allow pop-ups for onlinegdb.com.
- Clicking it again on the same project updates it.
- The description you type is shown to recruiters, and projects you describe are always listed,
  even if they're beginner level.

### 8.2 Download one file

In the OnlineGDB editor, click the **Download** button. If `npm run watch` (or the Sunday window)
is running, the file is imported automatically. Otherwise:
```powershell
npm run add -- "C:\Users\scott\Downloads\main.cpp" --title "Bank Account System"
```

### 8.3 The watcher, any time

```powershell
npm run watch
```
Leave it running while you code. Anything you download from OnlineGDB (single files or the
Download All zip) is imported within seconds. Press **Ctrl+C** to stop.

### 8.4 Fixing a title or description later

Every OnlineGDB project lives in `onlinegdb/projects/<name>/` with a `meta.json` like this:
```json
{
  "title": "Grocery List Editor With Undo Stack",
  "summary": "Optional: one sentence you write. Replaces the automatic summary.",
  "link": "https://onlinegdb.com/xxxx (optional public share link)",
  "sourceKey": "3f9c1a7e2b4d5c6e"
}
```
Edit `title` or add `summary`, save, then run `npm run build:fast`. Leave `sourceKey` and `hash`
alone; they're how the sync recognizes the project. (`sourceKey` is a scrambled fingerprint of the
project's original OnlineGDB name, so course labels in those names never end up in the files.)

---

## 9. How skills are detected

`scripts/lib/analyze.mjs` reads every project's code and looks for clear patterns. Examples:

| Skill | What it looks for |
|---|---|
| Inheritance | `class Dog extends Animal`, `class Dog : public Animal`, `class Dog(Animal)` |
| Polymorphism | `virtual`, `override`, `@Override` |
| Abstraction & Interfaces | `interface`, `abstract`, pure virtual `= 0` |
| Encapsulation | `private` fields, getters like `getName()` |
| Templates / Generics | `template<`, `<T>` |
| Recursion | a function that calls itself inside its own body |
| Linked Structures | `Node`, `->next`, `.next =` |
| Hash Maps | `HashMap`, `unordered_map`, `dict` |
| Sorting & Searching | `sort(`, binary search (`mid = (lo + hi) / 2`) |
| Exception Handling | `try` / `catch` / `except` / `throw` |
| SQL Joins, Window Functions, CTEs | `JOIN`, `OVER (`, `WITH ... AS (` |
| Frameworks | Flask, FastAPI, Next.js, React, Supabase, Arduino, SFML, Gemini, and more (from READMEs) |

For GitHub repos it reads the README and the 4 largest source files. Skills are grouped into
**OOP & Design, SQL & Data, Data Structures & Algorithms, Language Features, Frameworks & Tools,
and Engineering Practices**.

**Level** (Foundations, Intermediate, Advanced) comes from how many skills a project uses, how much
object-oriented design it has, its size and its number of classes.

**"What it shows"** turns the top 3 skills into a recruiter-friendly sentence, for example:
*"Shows the developer uses polymorphism so new types plug in without rewriting callers, builds
class hierarchies so shared behavior lives in one place and protects object state behind a clean
public interface."*

---

## 10. How the weekly focus is chosen

The 8 industry areas live in `config/tracks.json`:

| Area | Your demand estimate |
|---|---|
| AI & LLM Applications | 0.95 |
| Backend Services & APIs | 0.90 |
| Object-Oriented Software Engineering | 0.80 |
| Data Pipelines & Automation | 0.80 |
| Full-Stack Web Development | 0.75 |
| Cloud, CI/CD & Observability | 0.70 |
| Embedded Systems & IoT | 0.65 |
| Game & Interactive Development | 0.50 |

Each week, every area gets a score:

```
score = demand  x  live trend  x  how much of your work fits  x  freshness
```

- **Demand:** your own estimate of how much employers are hiring for it (0 to 1). Edit it whenever
  the job market shifts.
- **Live trend:** the build counts new public GitHub projects using that area's topics this week
  versus last week (for example `fastapi`, `rest-api`, `backend`). Rising activity gives up to
  +30%, falling activity up to -30%.
- **Fit:** how many of your projects match the area. Areas where you have little to show are scored down.
- **Freshness:** areas used in the last two weeks are heavily scored down, so the page doesn't
  repeat itself.

The winning area stays for the whole week (Monday to Sunday). Then the build picks the **6 projects**
that fit it best, judged on language, keywords, matching skills, level, description and recency,
always including up to 2 strong OnlineGDB projects when they fit. The **spotlight** rotates daily
through the Intermediate and Advanced picks.

Examples from your real work:

| Week's focus | Featured |
|---|---|
| Backend Services & APIs | Amazon Locker Management System, REST API, ATS Pulse, Log Processing Pipeline, Git Request Triage, NASA Picture of the Day |
| Object-Oriented Software Engineering | Plant Information, Graph Representations, Velxio Claw Machine, Grocery List Editor, ArcadeGame, SGC3.0 |
| Data Pipelines & Automation | Amazon Locker Management System, Donor Acquisition Analysis, Log Processing Pipeline, System Monitoring Engine, World Cup Predictor, NCAA Recruitment |

---

## 11. What recruiters see on the page

From top to bottom:

1. **Header:** your name, headline and GitHub link.
2. **This week's focus:** the area, why employers care, and the live GitHub trend line.
3. **Spotlight today:** one strong project, shown large.
4. **This week's projects:** the featured picks, each card showing:
   - a source badge (GitHub or OnlineGDB), languages and level,
   - **What it is** and **What it shows**,
   - color-coded skill chips by category,
   - "Peek at the code" (OnlineGDB projects show an excerpt),
   - links to the code and any live demo.
5. **Fresh from OnlineGDB:** work added or edited in the last 14 days.
6. **Skills, with proof:** every skill found, with how many projects use it. Clicking one filters the list below.
7. **All projects:** everything shown, filterable by area. OnlineGDB beginner labs are summarized as
   "Plus 113 smaller practice exercises", so they show volume without burying your best work.

---

## 12. Customizing: every setting explained

### `config/profile.json`

| Setting | What it does | Current value |
|---|---|---|
| `name` | Your name at the top of the page. | `Scott Tran` |
| `headline` | The line under your name. | Software developer: object-oriented design, backend... |
| `githubUser` | Whose GitHub repos to read. | `scottynice12` |
| `links` | Links in the header. Add more like `"linkedin": "https://..."`. | GitHub |
| `projectsPerWeek` | How many featured projects. | `6` |
| `freshDays` | How long new OnlineGDB work counts as "fresh". | `14` |
| `inboxDir` | Folder the watcher and sync look in. | `~/Downloads` |
| `inboxExtensions` | File types the watcher imports. | `.sql .cpp .java .py ...` |
| `exclude` | **GitHub** repos to hide. | your gift and card pages |
| `onlinegdbExclude` | **OnlineGDB** projects to hide (their name on OnlineGDB). | `["Noah"]` |
| `onlinegdbMinLevel` | Lowest OnlineGDB level listed: `Foundations`, `Intermediate` or `Advanced`. | `Intermediate` |
| `publishOnlinegdb` | Which OnlineGDB projects go to GitHub: `listed`, `all` or `none` (section 16). | `listed` |
| `autoPush` | Commit and push to GitHub automatically after a sync or watcher import. | `true` |
| `pin` | GitHub repos (or project titles) always featured, whatever the week's focus. | none |
| `overrides` | Replace a GitHub repo's title or description on the page. | Gotham Protector |

Example: hide a repo, pin your best one and add LinkedIn:
```json
"exclude": ["Enrique", "Naomi", "Stacy-GF"],
"pin": ["ats-pulse"],
"links": {
  "github": "https://github.com/scottynice12",
  "linkedin": "https://www.linkedin.com/in/your-profile"
}
```
After any change: `npm run build:fast`, then refresh the page.

### `config/tracks.json`

Each area has:
- `name` and `pitch`: what recruiters read in the focus banner.
- `demand`: 0 to 1, your estimate of hiring demand.
- `trendTopics`: GitHub topics measured for the live trend.
- `signals`: which languages, keywords and skills count as a fit.

To make an area win more often, raise its `demand`. To change which projects fit, edit its `signals`.

> The weekly focus is locked once chosen. To re-pick it after editing tracks, delete the current week's
> entry from `data/history.json` (or the whole file), then rebuild.

---

## 13. Managing the Sunday scheduled task

The task's name: **Tiger Portfolio Automation weekly sync**. Its schedule: **every Sunday at 7:00 PM**.

### With Task Scheduler (no typing)

1. Press **Start**, type **Task Scheduler**, open it.
2. Click **Task Scheduler Library** on the left.
3. Find **Tiger Portfolio Automation weekly sync**. From there you can:
   - **Run** it now (right-click > Run),
   - **change the time or day** (double-click > Triggers tab > Edit),
   - **pause** it (right-click > Disable) or **remove** it (right-click > Delete).

### With PowerShell

See when it runs next:
```powershell
Get-ScheduledTask -TaskName 'Tiger Portfolio Automation weekly sync' | Get-ScheduledTaskInfo | Select-Object NextRunTime, LastRunTime
```

Run it now:
```powershell
Start-ScheduledTask -TaskName 'Tiger Portfolio Automation weekly sync'
```

Change it to Saturdays at 10:00 AM (example):
```powershell
Set-ScheduledTask -TaskName 'Tiger Portfolio Automation weekly sync' -Trigger (New-ScheduledTaskTrigger -Weekly -DaysOfWeek Saturday -At 10:00AM)
```

Pause and resume:
```powershell
Disable-ScheduledTask -TaskName 'Tiger Portfolio Automation weekly sync'
```
```powershell
Enable-ScheduledTask -TaskName 'Tiger Portfolio Automation weekly sync'
```

Remove it completely:
```powershell
Unregister-ScheduledTask -TaskName 'Tiger Portfolio Automation weekly sync' -Confirm:$false
```

### If you move the project folder

The task points to `scripts\weekly.mjs` inside the project folder. After moving the folder,
re-point it. Run this **from inside the moved folder**:
```powershell
$root = (Get-Location).Path; Set-ScheduledTask -TaskName 'Tiger Portfolio Automation weekly sync' -Action (New-ScheduledTaskAction -Execute (Get-Command node).Source -Argument "`"$root\scripts\weekly.mjs`"" -WorkingDirectory $root)
```

---

## 14. Troubleshooting

| Problem | Fix |
|---|---|
| `npm` or `node` is not recognized | Node.js isn't installed or the terminal was opened before installing. Install it, then open a new terminal. |
| `Cannot find module ...scripts/build.mjs` | You're not in the project folder. See section 4. |
| The site shows "No data yet" | Run `npm run build:fast` (or `npm run build`) once. |
| The site doesn't show my latest change | Refresh the page (F5). The site shows the last build. |
| `EADDRINUSE` when starting the site | It's already running in another terminal, or the port is taken. Use the open one, or `$env:PORT = 5000; npm run serve`. |
| `GitHub 403 ... rate limit` | Use the token: `$env:GITHUB_TOKEN = gh auth token; npm run build`. Or wait an hour. |
| `trend check failed` | GitHub's search limit was hit. The build still finishes; trends are measured again on the next build. |
| `No OnlineGDB zip found in Downloads` | Click Download All first, or give the zip's path: `npm run sync -- "path\to\file.zip"`. |
| The Sunday window opened but nothing imported | Make sure the zip saved to your **Downloads** folder (Edge > Settings > Downloads). Then run `npm run sync`. |
| The bookmark says it can't reach the portfolio | Start the site with `npm run serve`, and allow pop-ups for onlinegdb.com. |
| A project has a bad title | Edit `title` in its `onlinegdb/projects/<name>/meta.json`, then `npm run build:fast`. |
| A project shows up I don't want | GitHub: add it to `exclude`. OnlineGDB: add its name to `onlinegdbExclude`. Then `npm run build:fast`. |
| A skill was detected wrongly | The rules are in `scripts/lib/analyze.mjs` (`CODE_RULES`, `SQL_RULES`, `TEXT_RULES`). Adjust the pattern, then rebuild. |
| The Sunday task didn't run | Check Task Scheduler's **Last Run Result**. If the folder moved, re-point it (section 13). |
| `Push failed` after a sync | Your sync is saved locally. Run `git pull`, then `git push`. If GitHub asks you to sign in, sign in once and future pushes work by themselves. |

---

## 15. Command cheat sheet

All commands run inside the `tiger-portfolio-automation` folder.

| Command | What it does | When to use it |
|---|---|---|
| `npm run serve` | Runs the site at http://localhost:4173 | Whenever you want to look at the site |
| `$env:GITHUB_TOKEN = gh auth token; npm run build` | Full refresh: GitHub + OnlineGDB + trends | Weekly, or after pushing new repos |
| `npm run build:fast` | Rebuild in about a second, no internet | After changing a setting |
| `npm run weekly` | The Sunday routine, on demand | Any day you want to sync |
| `npm run sync` | Import the newest Download All zip | Right after clicking Download All |
| `npm run sync -- "file.zip"` | Import a specific zip | Older zips, or zips saved elsewhere |
| `npm run watch` | Auto-import anything downloaded from OnlineGDB | While you code |
| `npm run add -- "file" --title "Name"` | Add one file or folder | One-off imports |
| `npm run demo` | Build including the 2 sample projects | Demos only |
| `Start-ScheduledTask -TaskName 'Tiger Portfolio Automation weekly sync'` | Run the Sunday task now | Testing |

**Your typical week:**
1. **Sunday 7 PM:** Edge opens, you click **Download All**, done. It imports and pushes by itself.
2. **After pushing GitHub work:** `$env:GITHUB_TOKEN = gh auth token; npm run build`.
3. **To look at it:** `npm run serve`, then open http://localhost:4173.

---

## 16. Publishing on GitHub

The project is published:

- **Repo:** https://github.com/scottynice12/tiger-portfolio-automation (public)
- **Live site:** https://tigerportfolioautomation.devs.li (GitHub Pages, served from `docs/`, on a free [devs.li](https://devs.li) subdomain: a `CNAME` record pointing to `scottynice12.github.io`, plus the `docs/CNAME` file. The old github.io link redirects here.)
- **Daily refresh:** `.github/workflows/daily.yml` rebuilds the site **every day at 12:00 UTC**, and
  whenever you push changes to `onlinegdb/` or `config/`. It re-reads your GitHub repos and commits
  the refreshed site, with nothing running on your computer.

### What gets published

- Only the OnlineGDB projects the site **lists** (currently 23). Beginner labs and hidden projects
  (like Noah) stay on your computer. Each build writes that list into `.gitignore` automatically.
  Change it with `publishOnlinegdb` in `config/profile.json`: `"listed"` (default), `"all"` or `"none"`.
- **No course labels.** Course codes and textbook section numbers are stripped from titles, and each
  project's original OnlineGDB name is stored only as a scrambled fingerprint (`sourceKey`).
- Commits use your private GitHub no-reply address, not your personal email.

### Your Sunday routine, now that it's live

**Nothing extra to do: the sync pushes by itself.** After `npm run weekly`, `npm run sync` or
`npm run watch` imports something, it commits everything that changed (message like
`OnlineGDB sync: 2 new, 1 updated, 0 renamed`) and pushes it. The push triggers a rebuild on
GitHub, and the live site updates about a minute later.

How it avoids clashing with the daily refresh, which also commits:

1. The Sunday routine and `npm run sync` pull from GitHub **before** importing.
2. If GitHub still got a new commit in the meantime, the push replays your commit on top of it,
   keeping your newly built site files.
3. If that fails too (rare), nothing is lost: the commit stays on your computer, and the window says so.

To turn it off, set `"autoPush": false` in `config/profile.json` (or `$env:AUTO_PUSH = 0` for one run).
Then push by hand:
```powershell
git pull; git add -A; git commit -m "Weekly OnlineGDB sync"; git push
```

> The bookmark, the watcher and the Sunday task run on your computer and feed the repo.
> The bookmark only imports; the watcher and the Sunday task also push.
