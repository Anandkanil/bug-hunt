import { motion, AnimatePresence } from 'framer-motion';
import { useScanStore } from './store/useScanStore';
import { RepoInput } from './components/RepoInput';
import { AgentCard } from './components/AgentCard';
import { TerminalLog } from './components/TerminalLog';
import { DiffViewer } from './components/DiffViewer';
import { BugList } from './components/BugList';
import { PRResult } from './components/PRResult';
import { ScanStats } from './components/ScanStats';

const AGENT_KEYS = ['bugFinder', 'security', 'fixWriter', 'testChecker'];

export default function App() {
  const { phase, agents, bugs, terminalLines, diffs, prUrl, totalBugs, filesFixed, durationMs, error, reset } = useScanStore();
  const scanning = phase === 'scanning';
  const done = phase === 'done';

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0f', padding: '0 16px 64px' }}>
      <div style={{ maxWidth: 740, margin: '0 auto', paddingTop: 52 }}>

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <motion.div
              animate={{ boxShadow: ['0 0 6px #7c3aed', '0 0 18px #7c3aed', '0 0 6px #7c3aed'] }}
              transition={{ duration: 2, repeat: Infinity }}
              style={{ width: 9, height: 9, borderRadius: '50%', background: '#7c3aed' }}
            />
            <span style={{ color: '#7c3aed', fontSize: 11, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', fontFamily: 'JetBrains Mono, monospace' }}>
              Codex Community Hackathon · Kochi 2026
            </span>
          </div>

          <div style={{ fontSize: 38, fontWeight: 700, marginBottom: 10, fontFamily: 'Inter, sans-serif', color: '#f1f5f9', letterSpacing: '-0.02em' }}>
            Bug<span style={{ color: '#7c3aed' }}>Hunter</span>
          </div>

          <p style={{ color: '#64748b', fontSize: 14, marginBottom: 36, lineHeight: 1.7, maxWidth: 560 }}>
            4 AI agents scan your GitHub repo in parallel — finding bugs, writing fixes, opening a Pull Request automatically.
          </p>
        </motion.div>

        {/* Input */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <RepoInput />
        </motion.div>

        {/* Error */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              style={{ marginTop: 14, background: '#7f1d1d', border: '1px solid #ef4444', borderRadius: 8, padding: '11px 16px', color: '#fca5a5', fontSize: 13, fontFamily: 'JetBrains Mono, monospace' }}
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stats bar */}
        <AnimatePresence>
          {phase !== 'idle' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: 28 }}>
              <ScanStats />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Agent cards */}
        <AnimatePresence>
          {phase !== 'idle' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div style={{ fontSize: 11, color: '#475569', fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10 }}>
                Active Agents
              </div>
              <motion.div
                variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
                initial="hidden" animate="visible"
                style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}
              >
                {AGENT_KEYS.map(key => (
                  <AgentCard
                    key={key}
                    agentKey={key}
                    status={agents[key].status}
                    file={agents[key].file}
                    count={agents[key].count}
                    safe={agents[key].safe}
                  />
                ))}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Terminal log */}
        <AnimatePresence>
          {terminalLines.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 24 }}>
              <div style={{ fontSize: 11, color: '#475569', fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10 }}>
                Agent Terminal
              </div>
              <TerminalLog lines={terminalLines} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* PR Result celebration */}
        <AnimatePresence>
          {done && prUrl && (
            <PRResult prUrl={prUrl} totalBugs={totalBugs} filesFixed={filesFixed} durationMs={durationMs} onReset={reset} />
          )}
        </AnimatePresence>

        {/* Diff viewer */}
        <DiffViewer diffs={diffs} />

        {/* Bug list */}
        <BugList bugs={bugs} />

        {/* Footer */}
        <div style={{ marginTop: 60, textAlign: 'center', color: '#1a1a2e', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}>
          bug-hunter v2 · codex community hackathon · kochi 2026
        </div>
      </div>
    </div>
  );
}
