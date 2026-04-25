# Bug Hunter v2

> 4 AI agents · live terminal · typewriter diff · particle celebration

Built for **Codex Community Hackathon — Kochi, April 25 2026**

---

## Setup (do tonight)

```bash
# 1. Backend
cd backend
cp .env.example .env        # fill OPENAI_API_KEY and GITHUB_TOKEN
npm install

# 2. Frontend
cd ../frontend
npm install

# 3. Graphify (context manager)
pip install graphifyy && graphify install
cd ..
graphify .                  # run after every major build phase

# 4. Push demo repo to GitHub
cd demo-repo
git init && git add . && git commit -m "init: demo with planted bugs"
git remote add origin https://github.com/YOUR_USERNAME/bug-hunter-demo
git push -u origin main
```

## Run

```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend && npm run dev

# Open
http://localhost:5173
```

## Demo repo URL
```
https://github.com/YOUR_USERNAME/bug-hunter-demo
```
Paste this in the app → click Scan → watch all 4 bugs get found and fixed.

## Copilot prompt to start building
```
Read AGENTS.md, CLAUDE.md, CONTEXT.md, REQUIREMENTS.md and DESIGN.md.
Then build Phase 1: Express backend with health check, CORS, and the
scan route (POST /api/scan + GET /api/scan/status/:id SSE) exactly
as specified in REQUIREMENTS.md. Use ESM (import/export). Port 3001.
After finishing, update CONTEXT.md.
```

## If Copilot loses context
```
Read CONTEXT.md and graphify-out/GRAPH_REPORT.md to restore context, then continue.
```

## Stack
- Backend: Node.js ESM · Express · OpenAI API · Octokit
- Frontend: React · Vite · Framer Motion · Zustand
- Context: Graphify knowledge graph
- Theme: Cyberpunk Dark (purple #7c3aed + green #10b981)
- Animations: Level 3 — glow pulse · scan lines · typewriter diff · particle burst
