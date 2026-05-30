/**
 * components/ParkingGrid.jsx
 * ---------------------------
 * Visual grid of all 30 parking slots organized by zone.
 * Highlights the selected slot from search results.
 */

import React from 'react';
import { Car, Bike, Zap, Lock } from 'lucide-react';

const ZONE_COLORS = {
  A: { border: 'border-parking-accent/40', bg: 'bg-parking-accent/5', label: 'text-parking-accent' },
  B: { border: 'border-parking-purple/40', bg: 'bg-parking-purple/5', label: 'text-parking-purple' },
  C: { border: 'border-parking-amber/40',  bg: 'bg-parking-amber/5',  label: 'text-parking-amber'  },
};

const TYPE_ICONS = { Car: Car, Bike: Bike, EV: Zap };
const TYPE_COLORS = {
  Car:  { free: 'bg-parking-car/20 border-parking-car/50 text-parking-car',
          occ:  'bg-parking-car/40 border-parking-car glow-accent' },
  Bike: { free: 'bg-parking-bike/20 border-parking-bike/50 text-parking-bike',
          occ:  'bg-parking-bike/40 border-parking-bike' },
  EV:   { free: 'bg-parking-ev/20 border-parking-ev/50 text-parking-ev',
          occ:  'bg-parking-ev/40 border-parking-ev' },
};

function SlotCard({ slot, isSelected, isInPath, onFree }) {
  const Icon = TYPE_ICONS[slot.slot_type] || Car;
  const tc   = TYPE_COLORS[slot.slot_type] || TYPE_COLORS.Car;

  let cardClass = `slot-card relative border rounded-lg p-2 cursor-default text-center transition-all duration-300 `;
  if (isSelected) {
    cardClass += 'border-parking-green bg-parking-green/20 ring-2 ring-parking-green glow-green ';
  } else if (isInPath) {
    cardClass += 'border-parking-accent/80 bg-parking-accent/10 ';
  } else if (slot.is_occupied) {
    cardClass += `${tc.occ} opacity-75 `;
  } else {
    cardClass += `${tc.free} `;
  }

  return (
    <div className={cardClass} title={slot.is_occupied ? `Occupied by ${slot.vehicle_id}` : 'Free'}>
      {isSelected && (
        <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-parking-green animate-ping" />
      )}
      <div className="flex justify-center mb-0.5">
        <Icon size={12} />
      </div>
      <div className="font-mono text-xs font-bold leading-tight">{slot.slot_id}</div>
      {slot.is_occupied ? (
        <>
          <Lock size={8} className="mx-auto mt-0.5 opacity-60" />
          {onFree && (
            <button
              onClick={() => onFree(slot.slot_id)}
              className="mt-1 text-xs bg-parking-red/20 hover:bg-parking-red/40 text-parking-red border border-parking-red/40 rounded px-1 py-0.5 transition-colors"
            >
              Free
            </button>
          )}
        </>
      ) : (
        <div className="text-xs opacity-50 mt-0.5">Free</div>
      )}
      <div className="text-xs opacity-40 font-mono">{slot.distance_from_entry}m</div>
    </div>
  );
}

export default function ParkingGrid({ slots, selectedSlot, pathSlots = [], onFreeSlot }) {
  if (!slots || slots.length === 0) return (
    <div className="glass rounded-xl p-8 text-center text-slate-500">
      Loading parking data…
    </div>
  );

  // Group by zone
  const zones = {};
  slots.forEach(s => {
    zones[s.zone] = zones[s.zone] || [];
    zones[s.zone].push(s);
  });

  return (
    <div className="space-y-4">
      {/* Legend */}
      <div className="flex flex-wrap gap-3 text-xs text-slate-400">
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-parking-green/30 border border-parking-green inline-block" /> Selected</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-parking-accent/30 border border-parking-accent inline-block" /> In Path</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-parking-car/20 border border-parking-car/50 inline-block" /> Car</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-parking-bike/20 border border-parking-bike/50 inline-block" /> Bike</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-parking-ev/20 border border-parking-ev/50 inline-block" /> EV</span>
        <span className="flex items-center gap-1"><Lock size={10} /> Occupied</span>
      </div>

      {/* Zone grids */}
      {Object.entries(zones).sort().map(([zone, zSlots]) => {
        const zc = ZONE_COLORS[zone] || ZONE_COLORS.A;
        return (
          <div key={zone} className={`glass rounded-xl p-4 border ${zc.border} ${zc.bg}`}>
            <div className={`font-display font-bold text-sm mb-3 ${zc.label} flex items-center gap-2`}>
              <span>Zone {zone}</span>
              <span className="text-xs font-normal text-slate-400">
                ({zSlots.filter(s => !s.is_occupied).length} free / {zSlots.length} total)
              </span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {zSlots.map(slot => (
                <SlotCard
                  key={slot.slot_id}
                  slot={slot}
                  isSelected={slot.slot_id === selectedSlot}
                  isInPath={pathSlots.includes(slot.slot_id)}
                  onFree={onFreeSlot}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
