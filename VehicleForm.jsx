/**
 * components/PerformanceChart.jsx
 * --------------------------------
 * Recharts bar charts comparing algorithm metrics.
 */

import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis
} from 'recharts';

const ALGO_COLORS = {
  'BFS':              '#60a5fa',
  'DFS':              '#f59e0b',
  'UCS':              '#a855f7',
  'Greedy Best-First':'#00d4ff',
  'A*':               '#00ff88',
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1a2235] border border-[#1e3a5f] rounded-lg p-2 text-xs">
      <div className="font-mono font-bold text-[#00d4ff] mb-1">{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.fill }}>{p.name}: {p.value}</div>
      ))}
    </div>
  );
};

export default function PerformanceChart({ results }) {
  if (!results || results.length === 0) return null;

  const chartData = results.map(r => ({
    algo: r.algorithm.replace('Greedy Best-First', 'Greedy').replace('A*', 'A★'),
    cost: r.total_cost || 0,
    nodes: r.nodes_expanded || 0,
    time: r.execution_time_ms || 0,
    heuristic: r.heuristic_value || 0,
  }));

  const radarData = [
    { metric: 'Optimality',   ...Object.fromEntries(chartData.map(d => [d.algo, d.cost ? 20/d.cost : 0])) },
    { metric: 'Speed',        ...Object.fromEntries(chartData.map(d => [d.algo, d.time ? 1/d.time*100 : 0])) },
    { metric: 'Efficiency',   ...Object.fromEntries(chartData.map(d => [d.algo, d.nodes ? 20/d.nodes*5 : 0])) },
    { metric: 'Heuristic',    ...Object.fromEntries(chartData.map(d => [d.algo, d.heuristic ? 10/d.heuristic : 0])) },
  ];

  const barProps = {
    background: false,
    radius: [4, 4, 0, 0],
  };

  return (
    <div className="space-y-4">
      <div className="font-display font-bold text-parking-accent text-sm">Performance Comparison</div>

      {/* Nodes Expanded */}
      <div className="glass rounded-xl p-4">
        <div className="text-xs text-slate-400 mb-3 uppercase tracking-widest">Nodes Expanded</div>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={chartData} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" />
            <XAxis dataKey="algo" tick={{ fill: '#94a3b8', fontSize: 10 }} />
            <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="nodes" name="Nodes" fill="#a855f7" {...barProps} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Total Cost */}
      <div className="glass rounded-xl p-4">
        <div className="text-xs text-slate-400 mb-3 uppercase tracking-widest">Total Path Cost</div>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={chartData} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" />
            <XAxis dataKey="algo" tick={{ fill: '#94a3b8', fontSize: 10 }} />
            <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="cost" name="Cost" fill="#00d4ff" {...barProps} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Execution Time */}
      <div className="glass rounded-xl p-4">
        <div className="text-xs text-slate-400 mb-3 uppercase tracking-widest">Execution Time (ms)</div>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={chartData} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" />
            <XAxis dataKey="algo" tick={{ fill: '#94a3b8', fontSize: 10 }} />
            <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="time" name="Time (ms)" fill="#ffb347" {...barProps} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Summary table */}
      <div className="glass rounded-xl p-4 overflow-x-auto">
        <div className="text-xs text-slate-400 mb-3 uppercase tracking-widest">Summary Table</div>
        <table className="w-full text-xs">
          <thead>
            <tr className="text-slate-400 border-b border-parking-border">
              <th className="text-left py-1 pr-4">Algorithm</th>
              <th className="text-center py-1 px-2">Slot</th>
              <th className="text-center py-1 px-2">Cost</th>
              <th className="text-center py-1 px-2">Nodes</th>
              <th className="text-center py-1 px-2">Time (ms)</th>
              <th className="text-center py-1 px-2">h(n)</th>
            </tr>
          </thead>
          <tbody>
            {results.map((r, i) => {
              const algKey = r.algorithm.replace('Greedy Best-First', 'Greedy');
              const color  = ALGO_COLORS[r.algorithm] || '#94a3b8';
              const best   = results.every(x => (r.total_cost||0) <= (x.total_cost||0));
              return (
                <tr key={i} className="border-b border-parking-border/20">
                  <td className="py-1.5 pr-4 font-mono font-bold" style={{ color }}>{algKey}</td>
                  <td className="text-center font-mono text-parking-green">{r.selected_slot || '—'}</td>
                  <td className={`text-center font-mono ${best ? 'text-parking-green font-bold' : ''}`}>{r.total_cost ?? '—'}</td>
                  <td className="text-center text-parking-purple">{r.nodes_expanded}</td>
                  <td className="text-center text-parking-amber">{r.execution_time_ms}</td>
                  <td className="text-center text-parking-ev">{r.heuristic_value ?? '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
