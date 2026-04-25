import { motion } from 'framer-motion';
import { useScanStore } from '../store/useScanStore';

export function RepoInput() {
  const { repoUrl, setRepoUrl, startScan, phase } = useScanStore();
  const scanning = phase === 'scanning';

  return (
    <div style={{ display: 'flex', gap: 10 }}>
      <input
        value={repoUrl}
        onChange={e => setRepoUrl(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && !scanning && startScan()}
        placeholder="https://github.com/owner/repo"
        disabled={scanning}
        style={{
          flex: 1, background: '#12121a',
          border: `1px solid ${scanning ? '#7c3aed' : '#2a2a3e'}`,
          borderRadius: 8, padding: '12px 16px',
          color: '#f1f5f9', fontSize: 14,
          fontFamily: 'JetBrains Mono, monospace',
          transition: 'border-color 0.3s',
          boxShadow: scanning ? '0 0 0 2px #7c3aed33' : 'none',
        }}
      />
      <motion.button
        whileHover={{ scale: scanning ? 1 : 1.03 }}
        whileTap={{ scale: scanning ? 1 : 0.96 }}
        onClick={startScan}
        disabled={scanning || !repoUrl.trim()}
        style={{
          background: scanning ? '#1a1a26' : '#7c3aed',
          border: 'none', borderRadius: 8,
          padding: '12px 24px', color: scanning ? '#64748b' : '#fff',
          fontSize: 14, fontWeight: 600,
          cursor: scanning ? 'not-allowed' : 'pointer',
          whiteSpace: 'nowrap',
          transition: 'background 0.3s, box-shadow 0.3s',
          boxShadow: scanning ? 'none' : '0 0 16px #7c3aed55',
        }}
      >
        {scanning ? (
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <motion.span
              style={{ width: 8, height: 8, borderRadius: '50%', background: '#7c3aed', display: 'inline-block' }}
              animate={{ scale: [1, 1.6, 1], opacity: [1, 0.4, 1] }}
              transition={{ duration: 0.9, repeat: Infinity }}
            />
            Scanning...
          </span>
        ) : 'Scan Repo'}
      </motion.button>
    </div>
  );
}
