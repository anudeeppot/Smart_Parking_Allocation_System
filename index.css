/**
 * components/VehicleForm.jsx
 * ---------------------------
 * Form to enter vehicle ID, type, and choose algorithm.
 */

import React, { useState } from 'react';
import { Car, Bike, Zap, Search, Layers } from 'lucide-react';

const VEHICLE_TYPES = [
  { value: 'Car',  label: 'Car',      Icon: Car,  color: 'text-parking-car  border-parking-car/50  bg-parking-car/10' },
  { value: 'Bike', label: 'Bike',     Icon: Bike, color: 'text-parking-bike border-parking-bike/50 bg-parking-bike/10' },
  { value: 'EV',   label: 'EV',       Icon: Zap,  color: 'text-parking-ev   border-parking-ev/50   bg-parking-ev/10' },
];

const ALGORITHMS = [
  { value: 'bfs',    label: 'BFS',             desc: 'Breadth-First Search' },
  { value: 'dfs',    label: 'DFS',             desc: 'Depth-First Search' },
  { value: 'ucs',    label: 'UCS',             desc: 'Uniform Cost Search' },
  { value: 'greedy', label: 'Greedy',          desc: 'Greedy Best-First' },
  { value: 'astar',  label: 'A*',              desc: 'A* Search (optimal)' },
  { value: 'all',    label: 'Compare All',     desc: 'Run all 5 & compare' },
];

export default function VehicleForm({ onSearch, loading }) {
  const [vehicleId,   setVehicleId]   = useState('V001');
  const [vehicleType, setVehicleType] = useState('Car');
  const [algorithm,   setAlgorithm]   = useState('astar');
  const [allocate,    setAllocate]    = useState(true);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!vehicleId.trim()) return;
    onSearch({ vehicle_id: vehicleId.trim(), vehicle_type: vehicleType, algorithm, allocate });
  };

  return (
    <form onSubmit={handleSubmit} className="glass rounded-xl p-5 space-y-4">
      <h2 className="font-display font-bold text-parking-accent flex items-center gap-2">
        <Search size={16} /> Vehicle Entry
      </h2>

      {/* Vehicle ID */}
      <div>
        <label className="text-xs text-slate-400 uppercase tracking-widest block mb-1">Vehicle ID</label>
        <input
          value={vehicleId}
          onChange={e => setVehicleId(e.target.value)}
          placeholder="e.g. CAR001 / EV101 / BIKE05"
          className="w-full bg-parking-surface border border-parking-border rounded-lg px-3 py-2 text-sm font-mono text-white placeholder-slate-600 focus:outline-none focus:border-parking-accent transition-colors"
        />
      </div>

      {/* Vehicle Type */}
      <div>
        <label className="text-xs text-slate-400 uppercase tracking-widest block mb-2">Vehicle Type</label>
        <div className="grid grid-cols-3 gap-2">
          {VEHICLE_TYPES.map(({ value, label, Icon, color }) => (
            <button
              key={value}
              type="button"
              onClick={() => setVehicleType(value)}
              className={`flex items-center justify-center gap-1.5 border rounded-lg py-2 text-sm font-semibold transition-all duration-200 ${
                vehicleType === value
                  ? `${color} ring-2 ring-offset-1 ring-offset-parking-card`
                  : 'border-parking-border text-slate-400 hover:border-slate-500'
              }`}
            >
              <Icon size={14} /> {label}
            </button>
          ))}
        </div>
      </div>

      {/* Algorithm Selector */}
      <div>
        <label className="text-xs text-slate-400 uppercase tracking-widest block mb-2">Search Algorithm</label>
        <div className="grid grid-cols-2 gap-1.5">
          {ALGORITHMS.map(({ value, label, desc }) => (
            <button
              key={value}
              type="button"
              onClick={() => setAlgorithm(value)}
              className={`text-left rounded-lg px-3 py-2 border text-xs transition-all duration-200 ${
                algorithm === value
                  ? 'border-parking-accent bg-parking-accent/10 text-parking-accent'
                  : 'border-parking-border text-slate-400 hover:border-slate-500'
              }`}
            >
              <div className="font-mono font-bold">{label}</div>
              <div className="opacity-60 text-xs">{desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Allocate toggle */}
      <label className="flex items-center gap-2 cursor-pointer text-sm text-slate-300">
        <div
          onClick={() => setAllocate(!allocate)}
          className={`w-10 h-5 rounded-full transition-colors duration-300 relative ${allocate ? 'bg-parking-accent' : 'bg-slate-700'}`}
        >
          <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform duration-300 ${allocate ? 'translate-x-5' : ''}`} />
        </div>
        Actually allocate slot after search
      </label>

      {/* Submit */}
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-parking-accent hover:bg-parking-accentDim disabled:opacity-50 text-parking-bg font-display font-bold py-2.5 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
      >
        {loading ? (
          <span className="w-4 h-4 border-2 border-parking-bg/30 border-t-parking-bg rounded-full animate-spin" />
        ) : (
          <Search size={16} />
        )}
        {loading ? 'Searching…' : 'Find Parking Slot'}
      </button>
    </form>
  );
}
