import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function DiffViewer({ diffs }) {
  if (!diffs || diffs.length === 0) return null;

  return (
    <div style={{ marginTop: 24 }}>
      <div style={{ fontSize: 11, color: '#475569', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>
        Live Code Diff
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <AnimatePresence>
          {diffs.map((diff, i) => (
            <DiffCard key={diff.file + i} diff={diff} index={i} />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

function DiffCard({ diff, index }) {
  const [phase, setPhase] = useState('before'); // before | after
  const beforeLines = (diff.original || '').split('\n').slice(0, 12);
  const afterLines  = (diff.fixed   || '').split('\n').slice(0, 12);

  useEffect(() => {
    // After "before" types out, switch to "after"
    const beforeTime = beforeLines.join('').length * 18 + beforeLines.length * 100 + 600;
    const t = setTimeout(() => setPhase('after'), beforeTime);
    return () => clearTimeout(t);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.35, delay: index * 0.1 }}
      style={{ background: '#0d0d14', border: '1px solid #2a2a3e', borderRadius: 10, overflow: 'hidden' }}
    >
      {/* Header */}
      <div style={{ padding: '8px 14px', borderBottom: '1px solid #2a2a3e', display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#64748b' }}>{diff.file}</span>
        <span style={{ marginLeft: 'auto', fontSize: 10, fontWeight: 700, background: '#7f1d1d', color: '#fca5a5', padding: '2px 8px', borderRadius: 99 }}>
          {diff.bugCount} issue{diff.bugCount !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Before section */}
      <div style={{ borderLeft: '3px solid #ef444466', margin: '8px 12px', borderRadius: 4 }}>
        <div style={{ fontSize: 9, color: '#ef4444', padding: '4px 8px', letterSpacing: '0.06em', fontFamily: 'JetBrains Mono, monospace' }}>BEFORE</div>
        <TypewriterBlock lines={beforeLines} color='#fca5a5' active={phase === 'before'} instant={false} />
      </div>

      {/* After section */}
      <AnimatePresence>
        {phase === 'after' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            transition={{ duration: 0.3 }}
            style={{ borderLeft: '3px solid #10b98166', margin: '8px 12px 12px', borderRadius: 4 }}
          >
            <div style={{ fontSize: 9, color: '#10b981', padding: '4px 8px', letterSpacing: '0.06em', fontFamily: 'JetBrains Mono, monospace' }}>AFTER — FIXED</div>
            <TypewriterBlock lines={afterLines} color='#86efac' active={true} instant={false} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function TypewriterBlock({ lines, color, active, instant }) {
  const [visibleLines, setVisibleLines] = useState([]);
  const [currentLineText, setCurrentLineText] = useState('');
  const [lineIdx, setLineIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);

  useEffect(() => {
    if (!active || !lines.length) return;
    setVisibleLines([]);
    setCurrentLineText('');
    setLineIdx(0);
    setCharIdx(0);
  }, [active]);

  useEffect(() => {
    if (!active) return;
    if (lineIdx >= lines.length) return;

    const line = lines[lineIdx];
    if (charIdx < line.length) {
      const t = setTimeout(() => {
        setCurrentLineText(line.slice(0, charIdx + 1));
        setCharIdx(c => c + 1);
      }, instant ? 0 : 16);
      return () => clearTimeout(t);
    } else {
      const t = setTimeout(() => {
        setVisibleLines(v => [...v, line]);
        setCurrentLineText('');
        setLineIdx(i => i + 1);
        setCharIdx(0);
      }, instant ? 0 : 80);
      return () => clearTimeout(t);
    }
  }, [active, lineIdx, charIdx, lines, instant]);

  return (
    <div style={{ padding: '4px 8px 8px', fontFamily: 'JetBrains Mono, monospace', fontSize: 11, lineHeight: 1.7 }}>
      {visibleLines.map((line, i) => (
        <div key={i} style={{ color, whiteSpace: 'pre' }}>{line || ' '}</div>
      ))}
      {lineIdx < lines.length && (
        <div style={{ color, whiteSpace: 'pre', display: 'flex', alignItems: 'center' }}>
          {currentLineText}
          <motion.span animate={{ opacity: [1, 0, 1] }} transition={{ duration: 0.7, repeat: Infinity }} style={{ color: '#7c3aed' }}>█</motion.span>
        </div>
      )}
    </div>
  );
}
