@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --bg: #0a0e1a;
  --surface: #111827;
  --card: #1a2235;
  --border: #1e3a5f;
  --accent: #00d4ff;
  --green: #00ff88;
}

* { box-sizing: border-box; }

body {
  background: var(--bg);
  color: #e2e8f0;
  font-family: 'DM Sans', sans-serif;
  margin: 0;
  min-height: 100vh;
}

/* Scrollbar */
::-webkit-scrollbar { width: 6px; height: 6px; }
::-webkit-scrollbar-track { background: #111827; }
::-webkit-scrollbar-thumb { background: #1e3a5f; border-radius: 3px; }
::-webkit-scrollbar-thumb:hover { background: #00d4ff44; }

/* Glass card effect */
.glass {
  background: rgba(26, 34, 53, 0.8);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(0, 212, 255, 0.12);
}

/* Glow effects */
.glow-accent { box-shadow: 0 0 20px rgba(0, 212, 255, 0.3); }
.glow-green  { box-shadow: 0 0 20px rgba(0, 255, 136, 0.3); }
.glow-red    { box-shadow: 0 0 20px rgba(255, 71, 87, 0.3);  }

/* Animated scan line */
@keyframes scan {
  0%   { transform: translateY(-100%); }
  100% { transform: translateY(400%);  }
}
.scan-line {
  position: absolute;
  left: 0; right: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, #00d4ff55, transparent);
  animation: scan 4s linear infinite;
  pointer-events: none;
}

/* Slot grid animation */
.slot-card {
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.slot-card:hover {
  transform: scale(1.06);
  z-index: 10;
}

/* Tab active underline */
.tab-active {
  border-bottom: 2px solid #00d4ff;
  color: #00d4ff;
}

/* Badge */
.badge {
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.65rem;
  padding: 2px 6px;
  border-radius: 4px;
  font-weight: 600;
  letter-spacing: 0.05em;
}

/* Algorithm result card pulse when new */
@keyframes resultPulse {
  0%   { box-shadow: 0 0 0 0 rgba(0,212,255,0.5); }
  70%  { box-shadow: 0 0 0 12px rgba(0,212,255,0); }
  100% { box-shadow: 0 0 0 0  rgba(0,212,255,0);   }
}
.result-pulse { animation: resultPulse 0.8s ease-out; }
