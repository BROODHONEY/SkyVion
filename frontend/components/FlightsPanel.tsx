'use client';

import { useState } from 'react';
import { Trash2, Plus, Zap } from 'lucide-react';
import type { Flight } from '@/lib/types';

interface Props {
  flights: Flight[];
  onAdd: (flight: Omit<Flight, 'id' | 'createdAt'>) => void;
  onDelete: (id: string) => void;
  onLoadSample: () => void;
}

export default function FlightsPanel({ flights, onAdd, onDelete, onLoadSample }: Props) {
  const [name, setName] = useState('');
  const [operator, setOperator] = useState('');
  const [waypointsText, setWaypointsText] = useState(
    '[{"lat":12.9716,"lon":79.9456,"altitude":50},{"lat":12.975,"lon":79.95,"altitude":60}]'
  );
  const [error, setError] = useState('');

  function handleAdd() {
    if (!name) return;
    try {
      const waypoints = JSON.parse(waypointsText);
      onAdd({ name, operator, waypoints });
      setName(''); setOperator(''); setError('');
    } catch {
      setError('Invalid JSON for waypoints');
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Flight Plans</h2>

      <button
        onClick={onLoadSample}
        className="flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-700 text-white py-2 rounded text-sm font-medium transition-colors"
      >
        <Zap size={14} /> Load Sample Scenarios
      </button>

      <input
        className="bg-slate-700 border border-slate-600 rounded px-3 py-2 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-sky-500"
        placeholder="Flight name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <input
        className="bg-slate-700 border border-slate-600 rounded px-3 py-2 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-sky-500"
        placeholder="Operator (optional)"
        value={operator}
        onChange={(e) => setOperator(e.target.value)}
      />

      <div>
        <label className="text-xs text-slate-400 mb-1 block">Waypoints JSON</label>
        <textarea
          className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-sky-500 font-mono"
          rows={4}
          value={waypointsText}
          onChange={(e) => setWaypointsText(e.target.value)}
        />
        {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
      </div>

      <button
        onClick={handleAdd}
        className="flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-700 text-white py-2 rounded text-sm font-medium transition-colors"
      >
        <Plus size={14} /> Add Flight
      </button>

      <div className="flex flex-col gap-2 overflow-y-auto max-h-64">
        {flights.length === 0 && <p className="text-xs text-slate-500">No flights yet.</p>}
        {flights.map((f) => (
          <div key={f.id} className="flex items-center justify-between bg-slate-700 rounded px-3 py-2">
            <div>
              <p className="text-sm text-white">{f.name}</p>
              <p className="text-xs text-slate-400">{f.waypoints.length} waypoints{f.operator ? ` · ${f.operator}` : ''}</p>
            </div>
            <button onClick={() => onDelete(f.id)} className="text-slate-400 hover:text-red-400 transition-colors">
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
