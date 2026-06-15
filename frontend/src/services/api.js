/**
 * services/api.js
 * ----------------
 * All HTTP calls to the FastAPI backend.
 */

const API_BASE = process.env.VITE_API_URL || 'http://localhost:8000';

async function req(path, options = {}) {
  const res = await fetch(API_BASE + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}

// ── Slots & Stats ──────────────────────────────────────────────────────────
export const getSlots = ()        => req('/slots');
export const getStats = ()        => req('/stats');
export const freeSlot = (slot_id) => req('/slots/free', {
  method: 'POST',
  body: JSON.stringify({ slot_id })
});
export const resetAll = ()        => req('/reset', { method: 'POST' });

// ── AI Info (CO1) ──────────────────────────────────────────────────────────
export const getPeas  = ()        => req('/peas');
export const getGraph = ()        => req('/graph');

// ── Search Algorithms (CO2) ────────────────────────────────────────────────
export const runSearch = (payload) => req('/search', {
  method: 'POST',
  body: JSON.stringify(payload)
});

// ── CSP (CO3) ─────────────────────────────────────────────────────────────
export const runCSP    = (payload) => req('/csp', {
  method: 'POST',
  body: JSON.stringify(payload)
});
export const runAllCSP = (payload) => req('/csp/all', {
  method: 'POST',
  body: JSON.stringify(payload)
});

export const getAllocations = () => req('/allocations');
