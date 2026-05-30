/**
 * components/PeasPanel.jsx
 * -------------------------
 * CO1: Displays PEAS model, environment analysis, and problem formulation.
 */

import React, { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';

function Section({ title, children, color = 'text-parking-accent', defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-parking-border/50 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className={`w-full flex items-center justify-between px-4 py-3 bg-parking-surface hover:bg-parking-card transition-colors ${color} font-display font-bold text-sm`}
      >
        {title}
        {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
      </button>
      {open && <div className="px-4 py-3 space-y-2 text-xs text-slate-300 bg-parking-card/50">{children}</div>}
    </div>
  );
}

function ListItems({ items }) {
  return (
    <ul className="space-y-1">
      {items.map((item, i) => (
        <li key={i} className="flex gap-2">
          <span className="text-parking-accent shrink-0">▸</span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export default function PeasPanel({ peas }) {
  if (!peas) return <div className="text-slate-500 text-sm">Loading PEAS data…</div>;

  const { peas: p, environment_analysis: ea, problem_formulation: pf } = peas;

  return (
    <div className="space-y-2">
      {/* PEAS Model */}
      <Section title="PEAS Model" defaultOpen={true}>
        {p && Object.entries(p).map(([key, val]) => (
          <div key={key}>
            <div className="font-mono font-bold text-parking-accent uppercase text-xs mb-1">{key.replace(/_/g,' ')}</div>
            <ListItems items={Array.isArray(val) ? val : [val]} />
          </div>
        ))}
      </Section>

      {/* Environment Analysis */}
      <Section title="Environment Analysis" color="text-parking-purple">
        {ea && Object.entries(ea).map(([key, val]) => (
          <div key={key} className="bg-parking-surface rounded-lg p-2">
            <div className="font-mono font-bold text-parking-purple capitalize">{key}</div>
            <div className="text-parking-green font-bold">{val.type}</div>
            <div className="text-slate-400">{val.reason}</div>
          </div>
        ))}
      </Section>

      {/* Problem Formulation */}
      <Section title="Problem Formulation (CO1)" color="text-parking-amber">
        {pf && Object.entries(pf).map(([key, val]) => (
          <div key={key} className="flex gap-2">
            <span className="font-mono font-bold text-parking-amber capitalize shrink-0 w-28">{key.replace(/_/g,' ')}:</span>
            <span className="text-slate-300">{val}</span>
          </div>
        ))}
      </Section>

      {/* Knowledge Representation */}
      <Section title="Knowledge Representation" color="text-parking-ev">
        <div className="space-y-1">
          <div className="font-bold text-parking-ev">Graph-based Parking Lot</div>
          <div>• Each parking slot is a <b>node</b> in the graph</div>
          <div>• Connections between slots are <b>edges</b> with distance weights</div>
          <div>• Entry point is a special <b>ENTRY</b> node</div>
          <div>• h(n) = distance_from_entry (admissible heuristic for A*)</div>
          <div className="font-mono bg-parking-surface rounded p-2 mt-2 text-parking-accent">
            f(n) = g(n) + h(n)<br/>
            g(n) = actual cost from ENTRY to n<br/>
            h(n) = slot.distance_from_entry
          </div>
        </div>
      </Section>
    </div>
  );
}
