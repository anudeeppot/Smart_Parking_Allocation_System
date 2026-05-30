/**
 * App.jsx
 * --------
 * Root component with tab navigation:
 *   Dashboard | Parking Grid | Search (CO2) | CSP (CO3) | AI Info (CO1)
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Car, Grid3X3, Search, Brain, BarChart2, RefreshCw, Cpu, AlertTriangle } from 'lucide-react';

import Dashboard       from './components/Dashboard.jsx';
import ParkingGrid     from './components/ParkingGrid.jsx';
import VehicleForm     from './components/VehicleForm.jsx';
import SearchResult    from './components/SearchResult.jsx';
import CSPPanel        from './components/CSPPanel.jsx';
import PeasPanel       from './components/PeasPanel.jsx';
import PerformanceChart from './components/PerformanceChart.jsx';

import { getSlots, getStats, getPeas, freeSlot, resetAll, runSearch } from './services/api.js';

const TABS = [
  { id: 'dashboard', label: 'Dashboard',  Icon: BarChart2  },
  { id: 'grid',      label: 'Parking Lot',Icon: Grid3X3    },
  { id: 'search',    label: 'CO2 Search', Icon: Search     },
  { id: 'csp',       label: 'CO3 CSP',   Icon: Brain      },
  { id: 'peas',      label: 'CO1 PEAS',  Icon: Cpu        },
];

export default function App() {
  const [tab,          setTab]          = useState('dashboard');
  const [slots,        setSlots]        = useState([]);
  const [stats,        setStats]        = useState(null);
  const [peas,         setPeas]         = useState(null);
  const [searchResult, setSearchResult] = useState(null);
  const [loading,      setLoading]      = useState(false);
  const [error,        setError]        = useState('');
  const [lastUpdated,  setLastUpdated]  = useState(null);

  // Which slots to highlight in the grid
  const selectedSlot = searchResult?.selected_slot ||
    (searchResult?.comparison ? searchResult.comparison.find(r => r.algorithm === 'A*')?.selected_slot : null);
  const pathSlots = searchResult?.traversal_path || [];

  // ── Data fetchers ─────────────────────────────────────────────────────────
  const fetchSlots = useCallback(async () => {
    try {
      const data = await getSlots();
      setSlots(data.slots);
      setStats(data.stats);
      setLastUpdated(new Date());
    } catch (e) {
      setError('Cannot connect to backend. Is FastAPI running on port 8000?');
    }
  }, []);

  const fetchPeas = useCallback(async () => {
    try { setPeas(await getPeas()); } catch {}
  }, []);

  useEffect(() => {
    fetchSlots();
    fetchPeas();
    const interval = setInterval(fetchSlots, 5000);
    return () => clearInterval(interval);
  }, [fetchSlots, fetchPeas]);

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleSearch = async (payload) => {
    setLoading(true); setError(''); setSearchResult(null);
    try {
      const result = await runSearch(payload);
      setSearchResult(result);
      await fetchSlots();
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFreeSlot = async (slot_id) => {
    try { await freeSlot(slot_id); await fetchSlots(); } catch (e) { setError(e.message); }
  };

  const handleReset = async () => {
    if (!confirm('Reset all slots?')) return;
    try { await resetAll(); setSearchResult(null); await fetchSlots(); } catch (e) { setError(e.message); }
  };

  // Comparison results for performance chart
  const comparisonResults = searchResult?.comparison || null;

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-parking-bg text-white">
      {/* Header */}
      <header className="glass border-b border-parking-border/50 sticky top-0 z-50">
        <div className="max-w-screen-xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-parking-accent/20 border border-parking-accent/40 flex items-center justify-center">
              <Car size={16} className="text-parking-accent" />
            </div>
            <div>
              <div className="font-display font-bold text-sm leading-tight">Smart Parking AI</div>
              <div className="text-xs text-slate-500 font-mono">BFS · DFS · UCS · Greedy · A* · CSP</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {lastUpdated && (
              <span className="text-xs text-slate-500 hidden md:block font-mono">
                Updated {lastUpdated.toLocaleTimeString()}
              </span>
            )}
            {stats && (
              <div className="flex gap-2">
                <span className="badge bg-parking-green/20 text-parking-green">{stats.free} free</span>
                <span className="badge bg-parking-red/20 text-parking-red">{stats.occupied} occupied</span>
              </div>
            )}
            <button
              onClick={handleReset}
              title="Reset all slots"
              className="text-slate-500 hover:text-parking-red transition-colors"
            >
              <RefreshCw size={14} />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="max-w-screen-xl mx-auto px-4">
          <div className="flex gap-0 overflow-x-auto">
            {TABS.map(({ id, label, Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors border-b-2 -mb-px ${
                  tab === id
                    ? 'border-parking-accent text-parking-accent'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon size={12} /> {label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Error banner */}
      {error && (
        <div className="bg-parking-red/10 border-b border-parking-red/30 px-4 py-2 flex items-center gap-2 text-xs text-parking-red">
          <AlertTriangle size={12} />
          {error}
          <button onClick={() => setError('')} className="ml-auto underline">dismiss</button>
        </div>
      )}

      {/* Main content */}
      <main className="max-w-screen-xl mx-auto px-4 py-6">

        {/* ── DASHBOARD ── */}
        {tab === 'dashboard' && (
          <div className="space-y-6 animate-fade-up">
            <Dashboard stats={stats} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Mini grid preview */}
              <div>
                <h3 className="font-display font-bold text-slate-300 mb-3 text-sm">Live Parking Grid</h3>
                <ParkingGrid slots={slots} selectedSlot={selectedSlot} pathSlots={pathSlots} onFreeSlot={handleFreeSlot} />
              </div>
              {/* Quick search */}
              <div>
                <h3 className="font-display font-bold text-slate-300 mb-3 text-sm">Quick Search</h3>
                <VehicleForm onSearch={handleSearch} loading={loading} />
                {searchResult && !searchResult.comparison && (
                  <div className="mt-4">
                    <SearchResult result={searchResult} />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── PARKING GRID ── */}
        {tab === 'grid' && (
          <div className="animate-fade-up">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-parking-accent">Parking Lot — 30 Slots, 3 Zones</h2>
              <button onClick={fetchSlots} className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition-colors">
                <RefreshCw size={12} /> Refresh
              </button>
            </div>
            <ParkingGrid
              slots={slots}
              selectedSlot={selectedSlot}
              pathSlots={pathSlots}
              onFreeSlot={handleFreeSlot}
            />
          </div>
        )}

        {/* ── SEARCH (CO2) ── */}
        {tab === 'search' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-up">
            <div className="space-y-4">
              <h2 className="font-display font-bold text-parking-accent">Search Algorithms (CO2)</h2>
              <VehicleForm onSearch={handleSearch} loading={loading} />

              {/* Algorithm info cards */}
              <div className="space-y-2">
                {[
                  { name: 'BFS',    color: 'text-parking-car',    desc: 'Explores all nodes at depth d before d+1. Optimal for unweighted graphs.' },
                  { name: 'DFS',    color: 'text-parking-amber',  desc: 'Goes deep before backtracking. Memory-efficient but not optimal.' },
                  { name: 'UCS',    color: 'text-parking-purple', desc: 'Expands lowest-cost node. Optimal for weighted graphs. No heuristic.' },
                  { name: 'Greedy', color: 'text-parking-accent', desc: 'Expands node closest to goal (h(n)). Fast but not guaranteed optimal.' },
                  { name: 'A*',     color: 'text-parking-green',  desc: 'f(n)=g(n)+h(n). Optimal + efficient. Best of UCS and Greedy.' },
                ].map(({ name, color, desc }) => (
                  <div key={name} className="glass rounded-lg px-3 py-2 flex gap-3 items-start text-xs">
                    <span className={`font-mono font-bold w-14 shrink-0 ${color}`}>{name}</span>
                    <span className="text-slate-400">{desc}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {searchResult && <SearchResult result={searchResult} />}
              {comparisonResults && <PerformanceChart results={comparisonResults} />}
              {!searchResult && (
                <div className="glass rounded-xl p-8 text-center text-slate-500">
                  <Search size={32} className="mx-auto mb-3 opacity-30" />
                  <p className="text-sm">Run a search to see results and performance metrics.</p>
                  <p className="text-xs mt-1">Select "Compare All" to benchmark all 5 algorithms.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── CSP (CO3) ── */}
        {tab === 'csp' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-up">
            <div>
              <h2 className="font-display font-bold text-parking-purple mb-4">CSP Allocation (CO3)</h2>

              {/* CSP info */}
              <div className="glass rounded-xl p-4 mb-4 text-xs space-y-2">
                <div className="font-bold text-parking-purple">CSP Formulation</div>
                <div><span className="text-slate-400">Variables:</span> Each vehicle to be parked</div>
                <div><span className="text-slate-400">Domains:</span> Available compatible slots per vehicle</div>
                <div className="font-bold text-parking-amber mt-2">Constraints:</div>
                <div>1. EV vehicles → EV slots only</div>
                <div>2. Bike vehicles → Bike slots only</div>
                <div>3. Car vehicles → Car slots only</div>
                <div>4. One vehicle per slot (no duplicates)</div>
                <div>5. Occupied slots cannot be assigned</div>
                <div className="font-bold text-parking-accent mt-2">Algorithms:</div>
                <div>• <b>Backtracking</b>: Try slot, recurse, undo on failure</div>
                <div>• <b>MRV</b>: Pick vehicle with fewest legal slots first</div>
                <div>• <b>Forward Checking</b>: Detect dead-ends early by pruning future domains</div>
              </div>

              <CSPPanel onAllocationDone={fetchSlots} />
            </div>

            <div>
              <h3 className="font-display font-bold text-slate-300 mb-3 text-sm">Current Lot Status</h3>
              <ParkingGrid slots={slots} onFreeSlot={handleFreeSlot} />
            </div>
          </div>
        )}

        {/* ── PEAS / CO1 ── */}
        {tab === 'peas' && (
          <div className="max-w-2xl animate-fade-up">
            <h2 className="font-display font-bold text-parking-accent mb-4">AI Agent Design (CO1)</h2>
            <PeasPanel peas={peas} />
          </div>
        )}
      </main>
    </div>
  );
}
