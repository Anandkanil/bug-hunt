import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

const COLORS = ['#7c3aed', '#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#ec4899', '#06b6d4'];

function Particle({ x, y, color, angle, dist, delay }) {
  const rad = (angle * Math.PI) / 180;
  const tx = Math.cos(rad) * dist;
  const ty = Math.sin(rad) * dist;
  return (
    <motion.div
      initial={{ x, y, scale: 1, opacity: 1 }}
      animate={{ x: x + tx, y: y + ty, scale: 0, opacity: 0 }}
      transition={{ duration: 0.8 + Math.random() * 0.4, delay, ease: 'easeOut' }}
      style={{ position: 'fixed', width: 6 + Math.random() * 5, height: 6 + Math.random() * 5, borderRadius: '50%', background: color, pointerEvents: 'none', zIndex: 9999 }}
    />
  );
}

export function PRResult({ prUrl, totalBugs, filesFixed, durationMs, onReset }) {
  const particles = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    x: window.innerWidth / 2 - 3,
    y: window.innerHeight / 2 - 3,
    color: COLORS[i % COLORS.length],
    angle: (i / 20) * 360 + Math.random() * 18,
    dist: 80 + Math.random() * 140,
    delay: Math.random() * 0.15,
  }));

  const secs = durationMs ? (durationMs / 1000).toFixed(1) : null;

  return (
    <>
      {/* Screen glow flash */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.35, 0] }}
        transition={{ duration: 1.2, ease: 'easeInOut' }}
        style={{ position: 'fixed', inset: 0, background: 'radial-gradient(ellipse at center, #7c3aed44 0%, #10b98122 50%, transparent 100%)', pointerEvents: 'none', zIndex: 9998 }}
      />

      {/* Particles */}
      {particles.map(p => <Particle key={p.id} {...p} />)}

      {/* PR Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.75, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 220, damping: 16, delay: 0.1 }}
        style={{
          marginTop: 32,
          background: '#052e16',
          border: '1px solid #10b981',
          borderRadius: 16,
          padding: '28px 24px',
          textAlign: 'center',
          boxShadow: '0 0 40px rgba(16,185,129,0.2), 0 0 80px rgba(16,185,129,0.08)',
        }}
      >
        {/* Check icon */}
        <motion.div
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 18, delay: 0.2 }}
          style={{ marginBottom: 14 }}
        >
          <svg width="52" height="52" viewBox="0 0 52 52" style={{ margin: '0 auto', display: 'block' }}>
            <circle cx="26" cy="26" r="24" stroke="#10b981" strokeWidth="1.5" fill="none" />
            <motion.path
              d="M15 26 L22 33 L37 18"
              stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.5, delay: 0.4, ease: 'easeOut' }}
            />
          </svg>
        </motion.div>

        <div style={{ color: '#10b981', fontWeight: 700, fontSize: 20, marginBottom: 6 }}>Pull Request Opened</div>
        <div style={{ color: '#86efac', fontSize: 14, marginBottom: 20 }}>
          {totalBugs} issue{totalBugs !== 1 ? 's' : ''} found and fixed automatically
          {secs && ` in ${secs}s`}
        </div>

        {/* Stats row */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginBottom: 22 }}>
          <StatPill label="Bugs fixed" value={totalBugs} color="#ef4444" />
          <StatPill label="Files" value={filesFixed} color="#3b82f6" />
          {secs && <StatPill label="Time" value={`${secs}s`} color="#f59e0b" />}
        </div>

        <motion.a
          href={prUrl}
          target="_blank"
          rel="noopener noreferrer"
          whileHover={{ scale: 1.04, boxShadow: '0 0 24px #10b98166' }}
          whileTap={{ scale: 0.97 }}
          style={{
            display: 'inline-block', background: '#10b981', color: '#052e16',
            fontWeight: 700, fontSize: 14, padding: '11px 28px', borderRadius: 8,
            textDecoration: 'none', marginBottom: 14,
            boxShadow: '0 0 16px #10b98155',
          }}
        >
          View Pull Request on GitHub →
        </motion.a>
        <br />
        <button
          onClick={onReset}
          style={{ background: 'transparent', border: '1px solid #2a2a3e', color: '#64748b', borderRadius: 8, padding: '8px 20px', fontSize: 12, cursor: 'pointer' }}
        >
          Scan another repo
        </button>
      </motion.div>
    </>
  );
}

function StatPill({ label, value, color }) {
  return (
    <div style={{ background: color + '18', border: `1px solid ${color}44`, borderRadius: 8, padding: '8px 16px', minWidth: 72 }}>
      <div style={{ fontSize: 18, fontWeight: 700, color }}>{value}</div>
      <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{label}</div>
    </div>
  );
}
