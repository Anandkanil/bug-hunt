import { motion, AnimatePresence } from 'framer-motion';

const AGENT_META = {
  bugFinder:   { name: 'Bug Finder',   role: 'Logic & runtime errors',   color: '#7c3aed' },
  security:    { name: 'Security',     role: 'Vulns & secrets',          color: '#ef4444' },
  fixWriter:   { name: 'Fix Writer',   role: 'Rewrites broken code',     color: '#3b82f6' },
  testChecker: { name: 'Test Checker', role: 'Validates fixes are safe', color: '#f59e0b' },
};

const STATUS_BORDER = {
  idle:     '#2a2a3e',
  scanning: '#7c3aed',
  fixing:   '#3b82f6',
  checking: '#f59e0b',
  done:     '#10b981',
  error:    '#ef4444',
};

export function AgentCard({ agentKey, status, file, count, safe }) {
  const meta = AGENT_META[agentKey];
  const borderColor = STATUS_BORDER[status] || '#2a2a3e';
  const isActive = ['scanning', 'fixing', 'checking'].includes(status);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      style={{
        position: 'relative', overflow: 'hidden',
        background: '#12121a', borderRadius: 10,
        padding: '14px 16px',
        border: `1px solid ${borderColor}`,
        transition: 'border-color 0.4s',
      }}
    >
      {/* Glow pulse when active */}
      {isActive && (
        <motion.div
          style={{ position: 'absolute', inset: 0, borderRadius: 10, border: `1px solid ${borderColor}`, pointerEvents: 'none' }}
          animate={{ boxShadow: [`0 0 0 0 ${borderColor}00`, `0 0 16px 4px ${borderColor}55`, `0 0 0 0 ${borderColor}00`] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}

      {/* Scan line sweep */}
      <AnimatePresence>
        {isActive && (
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '400%' }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
            style={{ position: 'absolute', top: 0, left: 0, width: '30%', height: 1, background: `linear-gradient(90deg, transparent, ${borderColor}, transparent)`, pointerEvents: 'none' }}
          />
        )}
      </AnimatePresence>

      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        {/* Icon dot */}
        <motion.div
          animate={isActive ? { opacity: [1, 0.3, 1] } : {}}
          transition={{ duration: 0.9, repeat: Infinity }}
          style={{ width: 8, height: 8, borderRadius: '50%', background: isActive ? borderColor : (status === 'done' ? '#10b981' : '#2a2a3e'), marginTop: 5, flexShrink: 0, boxShadow: isActive ? `0 0 8px ${borderColor}` : 'none' }}
        />

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
            <span style={{ color: '#f1f5f9', fontWeight: 500, fontSize: 13 }}>{meta.name}</span>
            <StatusBadge status={status} color={borderColor} />
          </div>
          <div style={{ color: '#475569', fontSize: 11 }}>{meta.role}</div>
          {file && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{ marginTop: 6, fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: '#64748b', background: '#0a0a0f', padding: '3px 7px', borderRadius: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
            >
              {file}
            </motion.div>
          )}
        </div>

        {/* Count badge */}
        {count > 0 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 18 }}
            style={{ background: agentKey === 'security' ? '#7f1d1d' : '#1e1b4b', color: agentKey === 'security' ? '#fca5a5' : '#a5b4fc', borderRadius: 99, padding: '2px 9px', fontSize: 11, fontWeight: 700, flexShrink: 0 }}
          >
            {count}
          </motion.div>
        )}

        {/* Safe badge for testChecker */}
        {agentKey === 'testChecker' && safe !== null && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 18 }}
            style={{ background: safe ? '#052e16' : '#7f1d1d', color: safe ? '#86efac' : '#fca5a5', borderRadius: 99, padding: '2px 9px', fontSize: 11, fontWeight: 700 }}
          >
            {safe ? 'Safe' : 'Warn'}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

function StatusBadge({ status, color }) {
  const labels = { idle: 'Idle', scanning: 'Scanning', fixing: 'Fixing', checking: 'Checking', done: 'Done', error: 'Error' };
  const isActive = ['scanning', 'fixing', 'checking'].includes(status);
  return (
    <span style={{ fontSize: 10, color, background: color + '22', borderRadius: 99, padding: '1px 8px', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
      {isActive && (
        <motion.span style={{ width: 4, height: 4, borderRadius: '50%', background: color, display: 'inline-block' }} animate={{ opacity: [1, 0.2, 1] }} transition={{ duration: 0.8, repeat: Infinity }} />
      )}
      {labels[status] || status}
    </span>
  );
}
