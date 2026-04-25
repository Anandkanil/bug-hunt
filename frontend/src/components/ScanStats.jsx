import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useScanStore } from '../store/useScanStore';

export function ScanStats() {
  const { phase, bugs, startTime } = useScanStore();
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (phase !== 'scanning') { setElapsed(0); return; }
    const t = setInterval(() => setElapsed(Math.floor((Date.now() - startTime) / 1000)), 1000);
    return () => clearInterval(t);
  }, [phase, startTime]);

  if (phase === 'idle') return null;

  const mm = String(Math.floor(elapsed / 60)).padStart(2, '0');
  const ss = String(elapsed % 60).padStart(2, '0');

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}
    >
      <Pill label="Bugs found" value={bugs.length} color="#ef4444" pulse={bugs.length > 0} />
      <Pill label="Elapsed" value={`${mm}:${ss}`} color="#64748b" />
    </motion.div>
  );
}

function Pill({ label, value, color, pulse }) {
  return (
    <motion.div
      animate={pulse ? { boxShadow: ['0 0 0 0 ' + color + '00', '0 0 8px 2px ' + color + '44', '0 0 0 0 ' + color + '00'] } : {}}
      transition={{ duration: 1, repeat: pulse ? Infinity : 0 }}
      style={{ background: '#12121a', border: `1px solid ${color}44`, borderRadius: 8, padding: '6px 14px', display: 'flex', gap: 8, alignItems: 'center' }}
    >
      <span style={{ fontSize: 14, fontWeight: 700, color, fontFamily: 'JetBrains Mono, monospace' }}>{value}</span>
      <span style={{ fontSize: 11, color: '#475569' }}>{label}</span>
    </motion.div>
  );
}
