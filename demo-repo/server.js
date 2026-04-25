// demo-repo/server.js
// Pre-planted with 4 intentional bugs for hackathon demo
// Bug Hunter will find all 4 and fix them

import express from 'express';
import { createConnection } from 'mysql2';

const app = express();
app.use(express.json());

// BUG 1 — Hardcoded password (Security: Critical)
const db = createConnection({
  host: 'localhost',
  user: 'root',
  password: 'superSecret123',
  database: 'myapp',
});

// BUG 2 — SQL Injection (Security: Critical)
app.get('/user', (req, res) => {
  const id = req.query.id;
  db.query('SELECT * FROM users WHERE id=' + id, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// BUG 3 — Division by zero (Bug: High)
app.post('/average', (req, res) => {
  const items = req.body.items || [];
  const total = items.reduce((sum, n) => sum + n, 0);
  const average = total / items.length; // crashes when items is empty
  res.json({ average });
});

// BUG 4 — Missing auth check (Security: High)
app.delete('/user/:id', (req, res) => {
  // No authentication before deleting user
  db.query('DELETE FROM users WHERE id=?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ deleted: true });
  });
});

app.listen(3000, () => console.log('Demo server on port 3000'));
