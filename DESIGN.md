# Bug Hunter v2 — Design System

## Theme: Cyberpunk Dark

### Colors
```
--bg:         #0a0a0f   background
--surface:    #12121a   cards, panels
--surface2:   #1a1a26   hover, nested
--border:     #2a2a3e   default borders
--primary:    #7c3aed   purple — active/scanning
--primary-dim:#3b0764   purple bg tint
--success:    #10b981   green — done, PR opened
--success-dim:#052e16   green bg tint
--danger:     #ef4444   red — critical bugs
--danger-dim: #7f1d1d   red bg tint
--warning:    #f59e0b   amber — high severity
--warning-dim:#713f12   amber bg tint
--info:       #3b82f6   blue — low severity
--info-dim:   #1e3a5f   blue bg tint
--text:       #f1f5f9   primary text
--text-muted: #64748b   secondary text
--text-dim:   #475569   placeholder/hint
--font-ui:    'Inter', system-ui, sans-serif
--font-code:  'JetBrains Mono', 'Fira Code', monospace
```

### Animation Level 3 — High (Framer Motion variants)

#### Agent card — scanning state
```js
// Border glow pulse
const cardVariants = {
  idle:     { borderColor: '#2a2a3e', boxShadow: 'none' },
  scanning: {
    borderColor: ['#7c3aed', '#9f5cf0', '#7c3aed'],
    boxShadow: ['0 0 0 0 #7c3aed00','0 0 16px 4px #7c3aed55','0 0 0 0 #7c3aed00'],
    transition: { duration: 1.4, repeat: Infinity, ease: 'easeInOut' }
  },
  done:  { borderColor: '#10b981', boxShadow: '0 0 12px 2px #10b98133' },
  error: { borderColor: '#ef4444', boxShadow: 'none' },
}

// Scan line sweep (position: absolute, top: 0)
const scanLineVariants = {
  scanning: {
    x: ['-100%', '400%'],
    transition: { duration: 1.6, repeat: Infinity, ease: 'linear' }
  }
}
```

#### Agent card entrance (stagger)
```js
const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } }
}
const itemVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.96 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.35, ease: 'easeOut' } }
}
```

#### Bug item slide in
```js
const bugVariants = {
  hidden: { opacity: 0, x: -24 },
  visible: (i) => ({
    opacity: 1, x: 0,
    transition: { duration: 0.3, delay: i * 0.06, ease: 'easeOut' }
  })
}
```

#### PR Result — spring pop + particle burst
```js
const prCardVariants = {
  hidden: { opacity: 0, scale: 0.75, y: 20 },
  visible: {
    opacity: 1, scale: 1, y: 0,
    transition: { type: 'spring', stiffness: 220, damping: 16 }
  }
}
// Screen glow: animate a full-screen div opacity 0→0.4→0 over 1.2s
// Particles: 20 divs, each animates translate + opacity to random direction
```

#### Typewriter diff
```js
// Use useTypewriter hook
// Types each character with 22ms delay
// New line: 120ms pause between lines
// Cursor blinks at end of current line
```

#### Terminal log line entrance
```js
const termLineVariants = {
  hidden: { opacity: 0, y: 6 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.2 } }
}
```

### Component visual spec

#### TerminalLog panel
```
background: #050508
border: 1px solid #1a1a2e
border-radius: 10px
header: "// agent terminal" in #475569, 11px mono
body: scrollable, max-height: 220px
cursor: blinking block █ in #7c3aed
line colors:
  info  → #94a3b8
  agent → #c4b5fd  (purple)
  success → #6ee7b7 (green)
  warn  → #fbbf24  (amber)
prompt prefix: "> " in #7c3aed
```

#### DiffViewer card
```
background: #0d0d14
border: 1px solid #2a2a3e
border-radius: 10px
header: filename in mono + "DIFF" badge
BEFORE section: red left border (#ef4444), lines in #fca5a5
AFTER section: green left border (#10b981), lines in #86efac
line numbers: #2a2a3e, 3 chars wide
cursor: █ blinking purple, only on currently typing line
```

#### ScanStats bar
```
3 metric pills side by side:
  "Files scanned: N" — blue
  "Bugs found: N"    — red (pulses when count goes up)
  "Time: 00:00"      — muted (live ticking)
```

### Packages (frontend)
```
framer-motion    — all animations
zustand          — state management
```

### Packages (backend)
```
express          — server
cors             — CORS
dotenv           — env vars
openai           — AI agents
@octokit/rest    — GitHub API
uuid             — scan IDs
```
