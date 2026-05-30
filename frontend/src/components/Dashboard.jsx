/**
 * components/Dashboard.jsx
 * -------------------------
 * Top-level stats bar: total slots, occupancy, zone breakdown.
 */

import React from 'react';
import { Car, Bike, Zap, BarChart2 } from 'lucide-react';

const typeIcon = { Car: Car, Bike: Bike, EV: Zap };
const typeColor = {
  Car:  'text-parking-car  border-parking-car/30  bg-parking-car/10',
  Bike: 'text-parking-bike border-parking-bike/30 bg-parking-bike/10',
  EV:   'text-parking-ev   border-parking-ev/30   bg-parking-ev/10',
};

function StatCard({ label, value, sub, color = 'text-parking-accent' }) {
  return (
    <div className="glass rounded-xl p-4 flex flex-col gap-1">
      <span className="text-xs text-slate-400 uppercase tracking-widest">{label}</span>
      <span className={`text-3xl font-display font-bold ${color}`}>{value}</span>
      {sub && <span className="text-xs text-slate-500">{sub}</span>}
    </div>
  );
}

export default function Dashboard({ stats }) {
  if (!stats) return null;
  const pct = stats.total ? Math.round((stats.occupied / stats.total) * 100) : 0;

  return (
    <div className="space-y-4">
      {/* Main stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Total Slots"    value={stats.total}    color="text-white" />
        <StatCard label="Occupied"       value={stats.occupied} color="text-parking-red"    sub={`${pct}% full`} />
        <StatCard label="Free"           value={stats.free}     color="text-parking-green"  sub="available now" />
        <StatCard label="Utilization"    value={`${pct}%`}      color="text-parking-accent" />
      </div>

      {/* Zone breakdown */}
      {stats.by_zone && (
        <div className="grid grid-cols-3 gap-3">
          {Object.entries(stats.by_zone).map(([zone, z]) => {
            const p = z.total ? Math.round((z.occupied / z.total) * 100) : 0;
            return (
              <div key={zone} className="glass rounded-xl p-3">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-display font-bold text-parking-accent">Zone {zone}</span>
                  <span className="badge bg-parking-border text-slate-300">{z.occupied}/{z.total}</span>
                </div>
                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${p}%`,
                      background: p > 80 ? '#ff4757' : p > 50 ? '#ffb347' : '#00ff88'
                    }}
                  />
                </div>
                <span className="text-xs text-slate-500 mt-1 block">{p}% occupied</span>
              </div>
            );
          })}
        </div>
      )}

      {/* Type breakdown */}
      {stats.by_type && (
        <div className="grid grid-cols-3 gap-3">
          {Object.entries(stats.by_type).map(([type, t]) => {
            const Icon = typeIcon[type] || BarChart2;
            const p = t.total ? Math.round((t.occupied / t.total) * 100) : 0;
            return (
              <div key={type} className={`glass rounded-xl p-3 border ${typeColor[type] || ''}`}>
                <div className="flex items-center gap-2 mb-1">
                  <Icon size={14} />
                  <span className="text-sm font-semibold">{type} Slots</span>
                </div>
                <div className="text-2xl font-display font-bold">{t.free}</div>
                <div className="text-xs opacity-60">{t.free} free / {t.total} total</div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
