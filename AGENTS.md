# Bug Hunter v2 — Agent Instructions

## Read this file completely before writing any code.

## Project overview
Bug Hunter is a multi-agent AI system. User pastes a GitHub repo URL → 4 specialist
AI agents scan in parallel → bugs found → code fixed → real GitHub Pull Request opened.
Frontend shows live terminal log, animated agent cards, typewriter diff, and particle
celebration on PR open.

## Theme: Cyberpunk Dark
- Background: #0a0a0f
- Surface: #12121a
- Border: #2a2a3e
- Primary: #7c3aed (purple)
- Success: #10b981 (green)
- Danger: #ef4444 (red)
- Warning: #f59e0b (amber)
- Info: #3b82f6 (blue)
- Text primary: #f1f5f9
- Text muted: #64748b
- Font UI: Inter
- Font code: JetBrains Mono

## Animations: Level 3 (High)
- Agent cards: glow pulse border + scan line sweep across top
- Terminal: typewriter character-by-character streaming
- Diff: typewriter character-by-character per line
- PR open: particle burst (14 particles) + screen glow flash + spring pop card
- Bugs appearing: slide in from left with stagger
- All Framer Motion — see DESIGN.md for exact variants

## Stack
- Backend: Node.js ESM, Express (port 3001)
- Frontend: React 18, Vite, Framer Motion, Zustand (port 5173)
- AI: OpenAI API — gpt-4o for bug/security/fix, gpt-4o-mini for test check
- GitHub: @octokit/rest
- Context: Graphify knowledge graph (graphify-out/GRAPH_REPORT.md)

## ALWAYS do before coding
1. Read CONTEXT.md — current build state
2. Read graphify-out/GRAPH_REPORT.md if it exists
3. Read REQUIREMENTS.md for feature spec
4. Read DESIGN.md for UI/animation spec

## File map
backend/src/index.js              → Express entry, CORS, routes
backend/src/routes/scan.js        → POST /api/scan, GET /api/scan/status/:id (SSE)
backend/src/agents/orchestrator.js → Master coordinator, emits terminal log events
backend/src/agents/bugFinder.js   → Logic bug detector, returns JSON
backend/src/agents/securityAgent.js → Vulnerability scanner, returns JSON
backend/src/agents/fixWriter.js   → Rewrites fixed code, returns string
backend/src/agents/testChecker.js → Validates fix safety, returns JSON
backend/src/utils/githubService.js → fetchRepoFiles, createPR via Octokit

frontend/src/App.jsx              → Root layout, Cyberpunk Dark theme
frontend/src/store/useScanStore.js → Zustand store + SSE consumer
frontend/src/hooks/useTypewriter.js → Typewriter animation hook
frontend/src/components/RepoInput.jsx     → URL input + scan button
frontend/src/components/AgentCard.jsx     → Glow pulse card per agent
frontend/src/components/TerminalLog.jsx   → Live fake terminal panel
frontend/src/components/DiffViewer.jsx    → Typewriter before/after diff
frontend/src/components/BugList.jsx       → Slide-in bug feed
frontend/src/components/PRResult.jsx      → Particle burst + glow celebration
frontend/src/components/ScanStats.jsx     → Files scanned, bugs found, time

## Agent architecture
POST /api/scan → orchestrator.runScan()
  → fetchRepoFiles (Octokit, max 15 files, .js .ts .jsx .tsx .py .go, max 50KB)
  → for each file:
      Promise.all([bugFinder, securityAgent])   ← PARALLEL
      → fixWriter(bugs + vulns)
      → testChecker(original, fixed)
      → emit SSE events at every step
  → createPR (branch + commit each safe fix + open PR)
  → emit pr_opened

## SSE events (backend → frontend)
scan_started    { owner, repo, fileCount }
terminal_log    { message, level: 'info'|'success'|'warn'|'agent' }
agent_update    { agent, status, file }
bugs_found      { file, bugs[], vulnerabilities[] }
diff_ready      { file, original, fixed, bugCount }
fix_ready       { file, safe, fixedCount, concerns[] }
pr_opened       { prUrl, totalBugs, filesFixed, durationMs }
scan_error      { message }

## Terminal log messages (orchestrator emits these)
emit terminal_log for every meaningful step:
  "Initialising scan for {owner}/{repo}..."
  "Fetching file tree from GitHub API..."
  "Found {n} scannable files"
  "[Bug Finder] Scanning {file}..."
  "[Security] Scanning {file}..."
  "[Bug Finder] Found {n} issues in {file}"
  "[Security] Found {n} vulnerabilities in {file}"
  "[Fix Writer] Rewriting {file}..."
  "[Test Checker] Validating fix for {file}..."
  "[Test Checker] Fix is safe ✓"
  "Creating branch bugfix/auto-{timestamp}..."
  "Committing {n} fixed files..."
  "Opening Pull Request..."
  "Done. PR opened: {prUrl}"

## Code rules
- ESM throughout (import/export, never require)
- Never use var — const/let only
- All agent functions return structured JSON — never plain text
- Always wrap OpenAI calls in try/catch, return empty result on failure
- Never hardcode API keys — process.env only
- Max 15 files, 50KB each, skip node_modules/dist/.env

## Context update rule
After every phase, update CONTEXT.md — mark done, list created files, note what's next.
If Copilot loses context: "Read CONTEXT.md and graphify-out/GRAPH_REPORT.md to restore context."
