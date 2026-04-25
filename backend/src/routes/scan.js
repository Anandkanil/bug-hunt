import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { runScan } from '../agents/orchestrator.js';

const router = Router();
const scans = new Map(); // scanId → { events: [] }

// POST /api/scan — start a scan
router.post('/', async (req, res) => {
  const { repoUrl } = req.body;
  if (!repoUrl) return res.status(400).json({ error: 'repoUrl is required' });

  const scanId = uuidv4();
  scans.set(scanId, { events: [], done: false });
  res.json({ scanId, status: 'started' });

  // Run scan in background
  runScan(repoUrl, (event, payload) => {
    const scan = scans.get(scanId);
    if (scan) scan.events.push({ event, payload });
  }).catch(err => {
    const scan = scans.get(scanId);
    if (scan) {
      scan.events.push({ event: 'scan_error', payload: { message: err.message } });
      scan.done = true;
    }
  }).then(() => {
    const scan = scans.get(scanId);
    if (scan) scan.done = true;
    // Clean up after 5 minutes
    setTimeout(() => scans.delete(scanId), 5 * 60 * 1000);
  });
});

// GET /api/scan/status/:scanId — SSE stream
router.get('/status/:scanId', (req, res) => {
  const { scanId } = req.params;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', 'http://localhost:5173');
  res.flushHeaders();

  let cursor = 0;

  const interval = setInterval(() => {
    const scan = scans.get(scanId);
    if (!scan) { clearInterval(interval); res.end(); return; }

    while (cursor < scan.events.length) {
      const { event, payload } = scan.events[cursor++];
      res.write(`data: ${JSON.stringify({ event, payload })}\n\n`);
      if (event === 'pr_opened' || event === 'scan_error') {
        clearInterval(interval);
        setTimeout(() => res.end(), 500);
        return;
      }
    }
  }, 250);

  req.on('close', () => clearInterval(interval));
});

export default router;
