/**
 * components/SearchResult.jsx
 * ----------------------------
 * Displays the result of a single algorithm search.
 * Shows selected slot, traversal path, cost, nodes expanded, time, heuristic.
 */

import React from 'react';
import { CheckCircle, XCircle, Route, Clock, Cpu, Target, Info } from 'lucide-react';

function MetricChip({ icon: Icon, label, value, color = 'text-parking-accent' }) {
  return (
    <div className="bg-parking-surface rounded-lg p-2 flex flex-col items-center gap-0.5">
      <Icon size={12} className={color} />
      <div className={`font-mono text-xs font-bold ${color}`}>{value}</div>
      <div className="text-xs text-slate-500 text-center leading-tight">{label}</div>
    </div>
  );
}

export default function SearchResult({ result }) {
  if (!result) return null;

  const isComparison = Array.isArray(result.comparison);

  if (isComparison) {
    return <ComparisonView results={result.comparison} />;
  }

  const ok = result.success;

  return (
    <div className={`glass rounded-xl p-4 space-y-3 result-pulse border ${ok ? 'border-parking-green/30' : 'border-parking-red/30'}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {ok
            ? <CheckCircle size={16} className="text-parking-green" />
            : <XCircle    size={16} className="text-parking-red"   />}
          <span className="font-display font-bold">{result.algorithm}</span>
        </div>
        <span className={`badge ${ok ? 'bg-parking-green/20 text-parking-green' : 'bg-parking-red/20 text-parking-red'}`}>
          {ok ? 'FOUND' : 'NOT FOUND'}
        </span>
      </div>

      {ok && (
        <>
          {/* Selected slot */}
          <div className="bg-parking-surface rounded-lg p-3 flex items-center justify-between">
            <span className="text-slate-400 text-sm">Selected Slot</span>
            <span className="font-mono font-bold text-parking-green text-lg">{result.selected_slot}</span>
          </div>

          {/* Metrics grid */}
          <div className="grid grid-cols-4 gap-2">
            <MetricChip icon={Route}  label="Total Cost"     value={result.total_cost}        color="text-parking-accent" />
            <MetricChip icon={Cpu}    label="Nodes Expanded" value={result.nodes_expanded}     color="text-parking-purple" />
            <MetricChip icon={Clock}  label="Time (ms)"      value={result.execution_time_ms}  color="text-parking-amber"  />
            <MetricChip icon={Target} label="Heuristic h(n)" value={result.heuristic_value ?? 'N/A'} color="text-parking-ev" />
          </div>

          {/* A* extra info */}
          {result.f_value !== undefined && (
            <div className="bg-parking-ev/5 border border-parking-ev/20 rounded-lg p-3 text-xs space-y-1">
              <div className="font-mono text-parking-ev font-bold">A* Formula: f(n) = g(n) + h(n)</div>
              <div className="text-slate-400">
                f = {result.f_value} &nbsp;|&nbsp; g = {result.g_value} &nbsp;|&nbsp; h = {result.heuristic_value}
              </div>
            </div>
          )}

          {/* A* explanation */}
          {result.why_better && (
            <div className="flex gap-2 text-xs text-slate-400 bg-parking-surface rounded-lg p-3">
              <Info size={12} className="text-parking-accent shrink-0 mt-0.5" />
              <span>{result.why_better}</span>
            </div>
          )}

          {/* Traversal path */}
          <div>
            <div className="text-xs text-slate-400 uppercase tracking-widest mb-1.5">Traversal Path</div>
            <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
              {result.traversal_path.map((n, i) => (
                <span key={i} className="badge bg-parking-surface text-slate-300">{n}</span>
              ))}
            </div>
          </div>
        </>
      )}

      {!ok && (
        <div className="text-parking-red text-sm bg-parking-red/10 rounded-lg p-3">
          {result.message || 'No compatible slot found.'}
        </div>
      )}
    </div>
  );
}

/* ─── Comparison View ───────────────────────────────────────────────────── */

function ComparisonView({ results }) {
  return (
    <div className="space-y-3">
      <div className="font-display font-bold text-parking-accent flex items-center gap-2">
        <Cpu size={14} /> Algorithm Comparison
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-parking-border text-slate-400">
              <th className="text-left py-2 px-3">Algorithm</th>
              <th className="text-center py-2 px-3">Slot</th>
              <th className="text-center py-2 px-3">Cost</th>
              <th className="text-center py-2 px-3">Nodes</th>
              <th className="text-center py-2 px-3">Time (ms)</th>
              <th className="text-center py-2 px-3">h(n)</th>
              <th className="text-center py-2 px-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {results.map((r, i) => (
              <tr key={i} className="border-b border-parking-border/30 hover:bg-parking-surface/50 transition-colors">
                <td className="py-2 px-3 font-mono font-bold text-parking-accent">{r.algorithm}</td>
                <td className="py-2 px-3 text-center font-mono text-parking-green">{r.selected_slot || '—'}</td>
                <td className="py-2 px-3 text-center">{r.total_cost ?? '—'}</td>
                <td className="py-2 px-3 text-center text-parking-purple">{r.nodes_expanded}</td>
                <td className="py-2 px-3 text-center text-parking-amber">{r.execution_time_ms}</td>
                <td className="py-2 px-3 text-center text-parking-ev">{r.heuristic_value ?? '—'}</td>
                <td className="py-2 px-3 text-center">
                  {r.success
                    ? <span className="badge bg-parking-green/20 text-parking-green">✓</span>
                    : <span className="badge bg-parking-red/20 text-parking-red">✗</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Why A* is better */}
      <div className="bg-parking-ev/5 border border-parking-ev/20 rounded-lg p-3 text-xs text-slate-300 space-y-1">
        <div className="font-bold text-parking-ev">Why A* outperforms others:</div>
        <div>• <b>vs BFS</b>: BFS ignores edge weights; A* uses h(n) to guide search, expanding fewer nodes.</div>
        <div>• <b>vs DFS</b>: DFS may find suboptimal deep paths; A* guarantees optimal cost.</div>
        <div>• <b>vs UCS</b>: UCS only uses g(n); A* adds h(n) = distance_from_entry to focus expansion.</div>
        <div>• <b>vs Greedy</b>: Greedy ignores actual cost g(n); A* balances both for guaranteed optimality.</div>
      </div>
    </div>
  );
}
