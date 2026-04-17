'use client';

import { Download } from 'lucide-react';
import type { Rule, Flight } from '@/lib/types';

interface Props {
  rules: Rule[];
  flights: Flight[];
  onExport: () => Promise<unknown>;
}

export default function ExportPanel({ rules, flights, onExport }: Props) {
  async function handleExport() {
    const data = await onExport();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `skyvion-export-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Export</h2>

      <div className="bg-slate-700 rounded p-3 text-sm">
        <p className="text-slate-300">{rules.length} rule(s) · {flights.length} flight(s)</p>
        <p className="text-xs text-slate-400 mt-1">Exports as machine-readable JSON for UTM integration.</p>
      </div>

      <button
        onClick={handleExport}
        className="flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-700 text-white py-2 rounded text-sm font-medium transition-colors"
      >
        <Download size={14} /> Download JSON
      </button>

      <div>
        <p className="text-xs text-slate-400 mb-2">Rule schema preview:</p>
        <pre className="bg-slate-900 rounded p-3 text-xs text-slate-300 overflow-x-auto">
{`{
  "id": "uuid",
  "name": "No-fly zone",
  "geometry": {
    "type": "polygon",
    "coordinates": [[lon, lat], ...]
  },
  "constraints": {
    "altitudeMax": 120,
    "timeStart": "ISO8601",
    "timeEnd": "ISO8601"
  }
}`}
        </pre>
      </div>
    </div>
  );
}
