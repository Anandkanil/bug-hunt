import { create } from 'zustand';

const DEFAULT_AGENTS = {
  bugFinder:   { status: 'idle', file: null, count: 0 },
  security:    { status: 'idle', file: null, count: 0 },
  fixWriter:   { status: 'idle', file: null, count: 0 },
  testChecker: { status: 'idle', file: null, safe: null },
};

export const useScanStore = create((set, get) => ({
  phase: 'idle', // idle | scanning | done | error
  repoUrl: '',
  scanId: null,
  agents: { ...DEFAULT_AGENTS },
  bugs: [],
  terminalLines: [],
  diffs: [],
  prUrl: null,
  totalBugs: 0,
  filesFixed: 0,
  durationMs: 0,
  startTime: null,
  error: null,

  setRepoUrl: (url) => set({ repoUrl: url }),

  startScan: async () => {
    const { repoUrl } = get();
    if (!repoUrl.trim()) return;

    set({
      phase: 'scanning',
      bugs: [],
      terminalLines: [],
      diffs: [],
      prUrl: null,
      totalBugs: 0,
      filesFixed: 0,
      durationMs: 0,
      error: null,
      startTime: Date.now(),
      agents: { ...DEFAULT_AGENTS },
    });

    let scanId;
    try {
      const res = await fetch('http://localhost:3001/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ repoUrl }),
      });
      const data = await res.json();
      scanId = data.scanId;
      set({ scanId });
    } catch (err) {
      set({ phase: 'error', error: 'Could not connect to backend. Is it running on port 3001?' });
      return;
    }

    const es = new EventSource(`http://localhost:3001/api/scan/status/${scanId}`);

    es.onmessage = (e) => {
      const { event, payload } = JSON.parse(e.data);

      if (event === 'terminal_log') {
        set(s => ({ terminalLines: [...s.terminalLines, { message: payload.message, level: payload.level, id: Date.now() + Math.random() }] }));
      }

      if (event === 'agent_update') {
        const key = payload.agent;
        if (key in get().agents) {
          set(s => ({ agents: { ...s.agents, [key]: { ...s.agents[key], status: payload.status, file: payload.file ?? s.agents[key].file } } }));
        }
      }

      if (event === 'bugs_found') {
        const newBugs = [
          ...(payload.bugs || []).map(b => ({ ...b, file: payload.file, kind: 'bug' })),
          ...(payload.vulnerabilities || []).map(v => ({ ...v, file: payload.file, kind: 'security' })),
        ];
        set(s => ({
          bugs: [...s.bugs, ...newBugs],
          agents: {
            ...s.agents,
            bugFinder: { ...s.agents.bugFinder, count: s.agents.bugFinder.count + (payload.bugs?.length || 0), status: 'done' },
            security:  { ...s.agents.security,  count: s.agents.security.count  + (payload.vulnerabilities?.length || 0), status: 'done' },
          },
        }));
      }

      if (event === 'diff_ready') {
        set(s => ({ diffs: [...s.diffs, payload] }));
      }

      if (event === 'fix_ready') {
        set(s => ({
          agents: {
            ...s.agents,
            fixWriter:   { ...s.agents.fixWriter,   status: 'done', count: s.agents.fixWriter.count + payload.fixedCount },
            testChecker: { ...s.agents.testChecker, status: 'done', safe: payload.safe },
          },
        }));
      }

      if (event === 'pr_opened') {
        set({ phase: 'done', prUrl: payload.prUrl, totalBugs: payload.totalBugs, filesFixed: payload.filesFixed, durationMs: payload.durationMs });
        es.close();
      }

      if (event === 'scan_error') {
        set({ phase: 'error', error: payload.message });
        es.close();
      }
    };

    es.onerror = () => {
      if (get().phase === 'scanning') {
        set({ phase: 'error', error: 'Connection lost. Check backend is running.' });
      }
      es.close();
    };
  },

  reset: () => set({
    phase: 'idle', scanId: null, repoUrl: '', bugs: [], terminalLines: [],
    diffs: [], prUrl: null, totalBugs: 0, filesFixed: 0, durationMs: 0,
    error: null, startTime: null, agents: { ...DEFAULT_AGENTS },
  }),
}));
