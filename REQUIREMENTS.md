# Bug Hunter v2 — Requirements

## Core flow
1. User pastes GitHub repo URL → clicks Scan
2. Live terminal log appears — streams agent thoughts character by character
3. Four agent cards show glow pulse + scan line while active
4. Bugs slide in from left as found — colour coded by severity
5. Typewriter diff appears — original code types out red, fixed code types green
6. PR opens → particle burst + screen glow + spring card

## Backend API

### POST /api/scan
Body: { repoUrl: "https://github.com/owner/repo" }
Response: { scanId: "uuid", status: "started" }

### GET /api/scan/status/:scanId  (SSE)
Content-Type: text/event-stream
Each message: data: JSON.stringify({ event, payload })\n\n

Events emitted in order:
  scan_started    { owner, repo, fileCount }
  terminal_log    { message, level }         ← many of these throughout
  agent_update    { agent, status, file }
  bugs_found      { file, bugs[], vulnerabilities[] }
  diff_ready      { file, original, fixed, bugCount }
  fix_ready       { file, safe, fixedCount, concerns[] }
  pr_opened       { prUrl, totalBugs, filesFixed, durationMs }
  scan_error      { message }

## File filtering
- Extensions: .js .ts .jsx .tsx .py .go
- Skip: node_modules/, dist/, .env, *.lock, *.log
- Max files: 15
- Max file size: 50KB
- Demo mode: scans pre-planted demo-repo (safe, always finds bugs)
- Public mode (future): any public GitHub URL

## Frontend components

### RepoInput
- URL text input (monospace, dark, purple focus ring)
- Scan button (purple, pulses while scanning)
- Enter key triggers scan

### TerminalLog
- Fake terminal panel, dark background, green/purple/white text
- Lines stream in one character at a time (typewriter)
- Auto-scrolls to bottom
- Colour per level: info=white, success=green, warn=amber, agent=purple
- Blinking cursor at end of current line

### AgentCard (×4)
- Bug Finder, Security, Fix Writer, Test Checker
- Status: idle | scanning | done | error
- Scanning: glow pulse border + scan line sweep + blinking dot
- Done: solid green border, count badge
- Grid 2×2

### DiffViewer
- Per file, appears when fix_ready fires
- BEFORE section: original lines type out in red
- AFTER section: fixed lines type out in green
- Monospace, dark surface card
- File name in header

### BugList
- Each bug slides in from left with stagger delay
- Left border colour = severity (red=critical, amber=high, yellow=medium, blue=low)
- Shows: file, line, description, severity badge, code snippet

### PRResult (celebration)
- Spring-pop card appears
- 20 particles burst in random directions
- Full screen glow pulse (purple → green → fade)
- PR link button (green, bold)
- Stats: N bugs fixed, N files, time taken
- "Scan another repo" reset button

### ScanStats (top bar during scan)
- Files scanned counter
- Bugs found counter
- Elapsed timer (live, ticking)

## Not needed for hackathon
- Auth / login
- Database (in-memory Map fine)
- Multiple concurrent scans
- Webhooks
