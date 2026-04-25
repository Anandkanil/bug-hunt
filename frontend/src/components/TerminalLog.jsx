import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const LEVEL_COLOR = {
  info:    '#94a3b8',
  agent:   '#c4b5fd',
  success: '#6ee7b7',
  warn:    '#fbbf24',
  error:   '#fca5a5',
};

export function TerminalLog({ lines }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  return (
    <div style={{ background: '#050508', border: '1px solid #1a1a2e', borderRadius: 10, overflow: 'hidden' }}>
      {/* Header */}
      <div style={{ padding: '8px 14px', borderBottom: '1px solid #1a1a2e', display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#ef4444', display: 'inline-block' }} />
        <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#f59e0b', display: 'inline-block' }} />
        <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
        <span style={{ marginLeft: 8, fontSize: 11, color: '#475569', fontFamily: 'JetBrains Mono, monospace' }}>// agent terminal</span>
      </div>

      {/* Log body */}
      <div style={{ padding: '12px 14px', maxHeight: 220, overflowY: 'auto', fontFamily: 'JetBrains Mono, monospace', fontSize: 12, lineHeight: 1.7 }}>
        <AnimatePresence initial={false}>
          {lines.map((line, i) => (
            <motion.div
              key={line.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
              style={{ color: LEVEL_COLOR[line.level] || '#94a3b8', display: 'flex', gap: 8 }}
            >
              <span style={{ color: '#7c3aed', flexShrink: 0 }}>{'>'}</span>
              <TypeLine text={line.message} isLast={i === lines.length - 1} />
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Blinking cursor at bottom */}
        {lines.length > 0 && (
          <div style={{ display: 'flex', gap: 8, marginTop: 2 }}>
            <span style={{ color: '#7c3aed' }}>{'>'}</span>
            <motion.span
              animate={{ opacity: [1, 0, 1] }}
              transition={{ duration: 0.9, repeat: Infinity }}
              style={{ color: '#7c3aed', fontSize: 13 }}
            >█</motion.span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}

function TypeLine({ text, isLast }) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const el = containerRef.current;
    el.textContent = '';
    let i = 0;
    const interval = setInterval(() => {
      if (i < text.length) {
        el.textContent += text[i];
        i++;
      } else {
        clearInterval(interval);
      }
    }, isLast ? 18 : 0); // Only animate last line, rest appear instantly
    return () => clearInterval(interval);
  }, [text, isLast]);

  return <span ref={containerRef} />;
}
