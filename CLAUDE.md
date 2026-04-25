# Bug Hunter v2 — Claude Code Context

## Before anything else
1. Read CONTEXT.md → current build state and what is done
2. Read graphify-out/GRAPH_REPORT.md → knowledge graph (if exists)
3. Read REQUIREMENTS.md → full feature spec
4. Read DESIGN.md → Cyberpunk Dark theme + Level 3 animation spec

## What this project is
Multi-agent bug scanner: GitHub URL → 4 parallel AI agents → live terminal log
→ typewriter diff → particles + glow on PR open.

## Key files
backend/src/agents/orchestrator.js  → master agent, emits all SSE + terminal events
backend/src/utils/githubService.js  → GitHub file fetch + PR creation
frontend/src/store/useScanStore.js  → all state + SSE listener
frontend/src/components/TerminalLog.jsx  → fake live terminal
frontend/src/components/DiffViewer.jsx   → typewriter diff
frontend/src/components/PRResult.jsx     → particle burst celebration

## Graphify
If graphify-out/GRAPH_REPORT.md exists, read it before searching raw files.
Run: graphify . to rebuild after major changes.

## Env vars needed
OPENAI_API_KEY=sk-...
GITHUB_TOKEN=ghp_...
PORT=3001
