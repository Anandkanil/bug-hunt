import { motion, AnimatePresence } from 'framer-motion';

const SEV = {
  critical: { border: '#ef4444', bg: '#7f1d1d', text: '#fca5a5' },
  high:     { border: '#f97316', bg: '#7c2d12', text: '#fdba74' },
  medium:   { border: '#f59e0b', bg: '#713f12', text: '#fde68a' },
  low:      { border: '#3b82f6', bg: '#1e3a5f', text: '#93c5fd' },
};

export function BugList({ bugs }) {
  if (!bugs.length) return null;

  return (
    <div style={{ marginTop: 24 }}>
      <div style={{ fontSize: 11, color: '#475569', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>
        Issues Found — {bugs.length}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <AnimatePresence>
          {bugs.map((bug, i) => {
            const s = SEV[bug.severity] || SEV.low;
            return (
              <motion.div
                key={i}
                custom={i}
                initial={{ opacity: 0, x: -24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: Math.min(i * 0.06, 0.5), ease: 'easeOut' }}
                style={{ background: '#12121a', borderRadius: 8, borderLeft: `3px solid ${s.border}`, padding: '10px 14px' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                  <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: '#475569', background: '#0a0a0f', padding: '2px 6px', borderRadius: 4 }}>
                    {bug.file}
                  </span>
                  {bug.line && <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: '#64748b' }}>:{bug.line}</span>}
                  <span style={{ marginLeft: 'auto', fontSize: 10, fontWeight: 700, background: s.bg, color: s.text, padding: '2px 8px', borderRadius: 99 }}>
                    {bug.kind === 'security' ? (bug.type || 'Security') : bug.severity}
                  </span>
                </div>
                <div style={{ color: '#cbd5e1', fontSize: 12, lineHeight: 1.5, marginBottom: bug.snippet ? 6 : 0 }}>
                  {bug.description}
                </div>
                {bug.snippet && (
                  <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: '#64748b', background: '#0a0a0f', padding: '5px 8px', borderRadius: 4, overflow: 'auto', whiteSpace: 'nowrap' }}>
                    {bug.snippet}
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
