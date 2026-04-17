'use client';

import { useState } from 'react';
import { Trash2, Plus } from 'lucide-react';
import type { Rule } from '@/lib/types';

interface Props {
  rules: Rule[];
  onAdd: (rule: Omit<Rule, 'id' | 'createdAt'>) => void;
  onDelete: (id: string) => void;
  drawingMode: 'none' | 'polygon' | 'circle';
  setDrawingMode: (m: 'none' | 'polygon' | 'circle') => void;
  pendingCoords: [number, number][];
  setPendingCoords: (c: [number, number][]) => void;
}

export default function RulesPanel({
  rules, onAdd, onDelete, drawingMode, setDrawingMode, pendingCoords, setPendingCoords,
}: Props) {
  const [name, setName] = useState('');
  const [altMin, setAltMin] = useState('');
  const [altMax, setAltMax] = useState('');
  const [timeStart, setTimeStart] = useState('');
  const [timeEnd, setTimeEnd] = useState('');
  const [circleRadius, setCircleRadius] = useState('500');

  function handleSave() {
    if (!name) return;
    if (drawingMode === 'polygon' && pendingCoords.length >= 3) {
      onAdd({
        name,
        geometry: { type: 'polygon', coordinates: pendingCoords },
        constraints: {
          altitudeMin: altMin ? Number(altMin) : undefined,
          altitudeMax: altMax ? Number(altMax) : undefined,
          timeStart: timeStart || undefined,
          timeEnd: timeEnd || undefined,
        },
      });
    } else if (drawingMode === 'circle' && pendingCoords.length >= 1) {
      const [lon, lat] = pendingCoords[0];
      onAdd({
        name,
        geometry: { type: 'circle', center: [lat, lon], radius: Number(circleRadius) },
        constraints: {
          altitudeMin: altMin ? Number(altMin) : undefined,
          altitudeMax: altMax ? Number(altMax) : undefined,
          timeStart: timeStart || undefined,
          timeEnd: timeEnd || undefined,
        },
      });
    }
    setName(''); setAltMin(''); setAltMax(''); setTimeStart(''); setTimeEnd('');
    setPendingCoords([]);
    setDrawingMode('none');
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Rule Encoding</h2>

      <input
        className="bg-slate-700 border border-slate-600 rounded px-3 py-2 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-orange-500"
        placeholder="Rule name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <div className="flex gap-2">
        <button
          onClick={() => { setDrawingMode('polygon'); setPendingCoords([]); }}
          className={`flex-1 py-2 rounded text-xs font-medium transition-colors ${drawingMode === 'polygon' ? 'bg-orange-500 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}
        >
          Draw Polygon
        </button>
        <button
          onClick={() => { setDrawingMode('circle'); setPendingCoords([]); }}
          className={`flex-1 py-2 rounded text-xs font-medium transition-colors ${drawingMode === 'circle' ? 'bg-orange-500 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}
        >
          Draw Circle
        </button>
      </div>

      {drawingMode !== 'none' && (
        <p className="text-xs text-slate-400">
          {drawingMode === 'polygon'
            ? `Click map to add points (${pendingCoords.length} added, need ≥3)`
            : `Click map to set center (${pendingCoords.length > 0 ? 'center set' : 'none'})`}
        </p>
      )}

      {drawingMode === 'circle' && (
        <input
          className="bg-slate-700 border border-slate-600 rounded px-3 py-2 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-orange-500"
          placeholder="Radius (meters)"
          value={circleRadius}
          onChange={(e) => setCircleRadius(e.target.value)}
          type="number"
        />
      )}

      <div className="grid grid-cols-2 gap-2">
        <input className="bg-slate-700 border border-slate-600 rounded px-3 py-2 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-orange-500" placeholder="Alt min (m)" value={altMin} onChange={(e) => setAltMin(e.target.value)} type="number" />
        <input className="bg-slate-700 border border-slate-600 rounded px-3 py-2 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-orange-500" placeholder="Alt max (m)" value={altMax} onChange={(e) => setAltMax(e.target.value)} type="number" />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-xs text-slate-400">Time start</label>
          <input className="w-full bg-slate-700 border border-slate-600 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-orange-500" type="datetime-local" value={timeStart} onChange={(e) => setTimeStart(e.target.value)} />
        </div>
        <div>
          <label className="text-xs text-slate-400">Time end</label>
          <input className="w-full bg-slate-700 border border-slate-600 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-orange-500" type="datetime-local" value={timeEnd} onChange={(e) => setTimeEnd(e.target.value)} />
        </div>
      </div>

      <button
        onClick={handleSave}
        className="flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white py-2 rounded text-sm font-medium transition-colors"
      >
        <Plus size={14} /> Save Rule
      </button>

      <div className="mt-2 flex flex-col gap-2 overflow-y-auto max-h-64">
        {rules.length === 0 && <p className="text-xs text-slate-500">No rules yet.</p>}
        {rules.map((r) => (
          <div key={r.id} className="flex items-center justify-between bg-slate-700 rounded px-3 py-2">
            <div>
              <p className="text-sm text-white">{r.name}</p>
              <p className="text-xs text-slate-400">{r.geometry.type}</p>
            </div>
            <button onClick={() => onDelete(r.id)} className="text-slate-400 hover:text-red-400 transition-colors">
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
