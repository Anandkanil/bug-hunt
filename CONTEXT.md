# Bug Hunter v2 — Live Build Context
> Update this file at the END of every phase. This is the agent's memory.
> If Copilot loses context say: "Read CONTEXT.md and graphify-out/GRAPH_REPORT.md to restore context."

## Current status
Phase: 0 — Pre-wired, not started building yet
Last updated: [fill when you start]

## Choices locked in
- Theme: Cyberpunk Dark (purple #7c3aed + green #10b981 on #0a0a0f)
- Diff style: Typewriter (character by character, red→green)
- Animations: Level 3 High (glow pulse, scan lines, particles on PR open)
- Terminal: Live fake terminal streaming agent thoughts
- Celebration: Particle burst + screen glow flash on PR open
- Demo scope: Pre-planted demo repo first

## Build phases
- [ ] Phase 0: Pre-wiring complete (all config files ready)
- [ ] Phase 1: Backend skeleton (Express + SSE route)
- [ ] Phase 2: 4 AI agents (bugFinder, securityAgent, fixWriter, testChecker)
- [ ] Phase 3: GitHub service (fetchRepoFiles + createPR)
- [ ] Phase 4: Orchestrator (coordinates agents, emits terminal logs + SSE)
- [ ] Phase 5: Frontend store (Zustand + SSE consumer)
- [ ] Phase 6: Frontend components (RepoInput, AgentCard, TerminalLog)
- [ ] Phase 7: DiffViewer (typewriter) + BugList (slide-in)
- [ ] Phase 8: PRResult (particles + glow) + ScanStats
- [ ] Phase 9: End-to-end test on demo repo

## Files created
(agent: add paths here as you create them)

## Working right now
Nothing yet — starting from scratch

## Known issues / blockers
None yet

## Environment
Backend port: 3001
Frontend port: 5173
Demo repo: https://github.com/[YOUR_USERNAME]/bug-hunter-demo
OpenAI models: gpt-4o (bug/security/fix), gpt-4o-mini (test check)

## Graphify status
- [ ] pip install graphifyy && graphify install
- [ ] graphify . (run after Phase 4 to build knowledge graph)
- [ ] GRAPH_REPORT.md exists in graphify-out/

## Copilot prompt to start Phase 1
"Read AGENTS.md, CLAUDE.md, CONTEXT.md, REQUIREMENTS.md and DESIGN.md.
Then build Phase 1: Express backend with health check, CORS, and the
scan route (POST /api/scan + GET /api/scan/status/:id SSE) exactly
as specified in REQUIREMENTS.md. Use ESM (import/export). Port 3001."
