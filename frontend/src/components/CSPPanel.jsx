/**
 * components/CSPPanel.jsx
 * ------------------------
 * CO3: CSP allocation panel.
 * Lets user add multiple vehicles and run backtracking / MRV / FC.
 */

import React, { useState } from 'react';
import { Plus, Trash2, Play, AlertTriangle, CheckCircle2, ChevronDown, ChevronRight } from 'lucide-react';
import { runCSP, runAllCSP } from '../services/api';

const VEHICLE_TYPES = ['Car', 'Bike', 'EV'];
const CSP_ALGOS = [
  { value: 'backtracking',     label: 'Backtracking' },
  { value: 'mrv',              label: 'MRV Heuristic' },
  { value: 'forward_checking', label: 'Forward Checking' },
  { value: 'all',              label: 'Compare All 3' },
];

let _counter = 1;

export default function CSPPanel({ onAllocationDone }) {
  const [vehicles, setVehicles]       = useState([
    { vehicle_id: 'EV101', vehicle_type: 'EV' },
    { vehicle_id: 'CAR001', vehicle_type: 'Car' },
    { vehicle_id: 'BIKE01', vehicle_type: 'Bike' },
  ]);
  const [cspAlgo, setCspAlgo]         = useState('backtracking');
  const [allocate, setAllocate]       = useState(false);
  const [result, setResult]           = useState(null);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState('');
  const [expandedSteps, setExpanded]  = useState({});

  const addVehicle = () => {
    _counter++;
    setVehicles(v => [...v, { vehicle_id: `V${String(_counter).padStart(3,'0')}`, vehicle_type: 'Car' }]);
  };

  const removeVehicle = (i) => setVehicles(v => v.filter((_, idx) => idx !== i));

  const updateVehicle = (i, field, val) => {
    setVehicles(v => v.map((x, idx) => idx === i ? { ...x, [field]: val } : x));
  };

  const run = async () => {
    setLoading(true); setError(''); setResult(null);
    try {
      let res;
      if (cspAlgo === 'all') {
        res = await runAllCSP({ vehicles, csp_algorithm: 'backtracking', allocate });
      } else {
        res = await runCSP({ vehicles, csp_algorithm: cspAlgo, allocate });
      }
      setResult(res);
      if (allocate) onAllocationDone?.();
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleStep = (key) => setExpanded(s => ({ ...s, [key]: !s[key] }));

  return (
    <div className="space-y-4">
      <div className="glass rounded-xl p-5 space-y-4">
        <h2 className="font-display font-bold text-parking-purple flex items-center gap-2">
          CSP Allocation (CO3)
        </h2>

        {/* Vehicle list */}
        <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
          {vehicles.map((v, i) => (
            <div key={i} className="flex gap-2 items-center">
              <input
                value={v.vehicle_id}
                onChange={e => updateVehicle(i, 'vehicle_id', e.target.value)}
                className="flex-1 bg-parking-surface border border-parking-border rounded-lg px-2 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-parking-purple"
                placeholder="Vehicle ID"
              />
              <select
                value={v.vehicle_type}
                onChange={e => updateVehicle(i, 'vehicle_type', e.target.value)}
                className="bg-parking-surface border border-parking-border rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-parking-purple"
              >
                {VEHICLE_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
              <button
                onClick={() => removeVehicle(i)}
                className="text-parking-red hover:text-red-300 transition-colors"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>

        <button
          onClick={addVehicle}
          className="w-full border border-dashed border-parking-border text-slate-400 hover:border-parking-purple hover:text-parking-purple rounded-lg py-1.5 text-xs flex items-center justify-center gap-1 transition-colors"
        >
          <Plus size={12} /> Add Vehicle
        </button>

        {/* CSP Algorithm */}
        <div>
          <label className="text-xs text-slate-400 uppercase tracking-widest block mb-2">CSP Algorithm</label>
          <div className="grid grid-cols-2 gap-1.5">
            {CSP_ALGOS.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => setCspAlgo(value)}
                className={`rounded-lg px-3 py-2 text-xs font-mono font-bold border transition-all ${
                  cspAlgo === value
                    ? 'border-parking-purple bg-parking-purple/10 text-parking-purple'
                    : 'border-parking-border text-slate-400 hover:border-slate-500'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Allocate toggle */}
        <label className="flex items-center gap-2 cursor-pointer text-sm text-slate-300">
          <div
            onClick={() => setAllocate(!allocate)}
            className={`w-10 h-5 rounded-full transition-colors relative ${allocate ? 'bg-parking-purple' : 'bg-slate-700'}`}
          >
            <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform ${allocate ? 'translate-x-5' : ''}`} />
          </div>
          Physically allocate slots
        </label>

        {error && <div className="text-parking-red text-xs bg-parking-red/10 rounded-lg p-2">{error}</div>}

        <button
          onClick={run}
          disabled={loading || vehicles.length === 0}
          className="w-full bg-parking-purple hover:bg-purple-600 disabled:opacity-50 text-white font-display font-bold py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          {loading
            ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            : <Play size={14} />}
          {loading ? 'Running CSP…' : 'Run CSP Allocation'}
        </button>
      </div>

      {/* Result */}
      {result && !result.comparison && <CSPResult result={result} expandedSteps={expandedSteps} toggleStep={toggleStep} />}
      {result?.comparison && result.comparison.map((r, i) => (
        <CSPResult key={i} result={r} expandedSteps={expandedSteps} toggleStep={(k) => toggleStep(`${i}-${k}`)} />
      ))}
    </div>
  );
}

function CSPResult({ result, expandedSteps, toggleStep }) {
  return (
    <div className="glass rounded-xl p-4 space-y-3 border border-parking-purple/20">
      <div className="flex items-center justify-between">
        <span className="font-display font-bold text-parking-purple">{result.algorithm}</span>
        <span className={`badge ${result.success ? 'bg-parking-green/20 text-parking-green' : 'bg-parking-red/20 text-parking-red'}`}>
          {result.assigned_count}/{result.total_vehicles} assigned
        </span>
      </div>

      {/* Assignments */}
      {Object.entries(result.assignment || {}).length > 0 && (
        <div className="space-y-1">
          <div className="text-xs text-slate-400 uppercase tracking-widest">Assignments</div>
          {Object.entries(result.assignment).map(([vid, slot]) => (
            <div key={vid} className="flex justify-between items-center bg-parking-surface rounded-lg px-3 py-1.5 text-xs">
              <span className="font-mono text-slate-300">{vid}</span>
              <span className="text-parking-green font-mono font-bold">→ {slot}</span>
              <CheckCircle2 size={12} className="text-parking-green" />
            </div>
          ))}
        </div>
      )}

      {/* Failures / Constraint Explanations */}
      {result.failures?.length > 0 && (
        <div className="space-y-1">
          <div className="text-xs text-slate-400 uppercase tracking-widest flex items-center gap-1">
            <AlertTriangle size={10} className="text-parking-amber" /> Constraint Failures
          </div>
          {result.failures.map((f, i) => (
            <div key={i} className="bg-parking-red/10 border border-parking-red/20 rounded-lg px-3 py-2 text-xs text-parking-red flex gap-2">
              <AlertTriangle size={10} className="shrink-0 mt-0.5" />
              {f}
            </div>
          ))}
        </div>
      )}

      {/* Steps (collapsible) */}
      {result.steps?.length > 0 && (
        <div>
          <button
            onClick={() => toggleStep('steps')}
            className="text-xs text-slate-400 flex items-center gap-1 hover:text-slate-200 transition-colors"
          >
            {expandedSteps['steps'] ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
            Search Steps ({result.steps.length})
          </button>
          {expandedSteps['steps'] && (
            <div className="mt-2 space-y-1 max-h-64 overflow-y-auto">
              {result.steps.map((step, i) => (
                <div key={i} className="bg-parking-surface rounded-lg px-3 py-2 text-xs">
                  <div className="flex justify-between">
                    <span className="font-mono text-slate-300">{step.vehicle}</span>
                    {step.assigned
                      ? <span className="text-parking-green">→ {step.assigned}</span>
                      : <span className="text-parking-red">failed</span>}
                  </div>
                  {step.mrv_value !== undefined && (
                    <div className="text-slate-500 mt-0.5">MRV value: {step.mrv_value}</div>
                  )}
                  {step.failure && <div className="text-parking-red mt-0.5">{step.failure}</div>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* FC pruning events */}
      {result.fc_pruning_events?.length > 0 && (
        <div>
          <div className="text-xs text-slate-400 uppercase tracking-widest mb-1">FC Pruning Events</div>
          {result.fc_pruning_events.map((e, i) => (
            <div key={i} className="text-xs text-parking-amber bg-parking-amber/5 rounded px-2 py-1">{e}</div>
          ))}
        </div>
      )}
    </div>
  );
}
