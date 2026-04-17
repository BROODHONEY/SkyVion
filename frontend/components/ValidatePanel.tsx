'use client';

import { useState } from 'react';
import { CheckCircle, AlertTriangle, XCircle, Play } from 'lucide-react';
import type { Flight, ValidationResult } from '@/lib/types';

interface Props {
  flights: Flight[];
  onValidate: (waypoints: Flight['waypoints']) => Promise<ValidationResult>;
  result: ValidationResult | null;
}

const statusIcon = {
  compliant: <CheckCircle size={18} className="text-green-400" />,
  conditional: <AlertTriangle size={18} className="text-yellow-400" />,
  violating: <XCircle size={18} className="text-red-400" />,
};

const statusLabel = {
  compliant: 'Compliant',
  conditional: 'Conditional',
  violating: 'Violating',
};

export default function ValidatePanel({ flights, onValidate, result }: Props) {
  const [selectedId, setSelectedId] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleValidate() {
    const flight = flights.find((f) => f.id === selectedId);
    if (!flight) return;
    setLoading(true);
    await onValidate(flight.waypoints);
    setLoading(false);
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Compliance Validator</h2>

      <select
        className="bg-slate-700 border border-slate-600 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-green-500"
        value={selectedId}
        onChange={(e) => setSelectedId(e.target.value)}
      >
        <option value="">Select a flight…</option>
        {flights.map((f) => (
          <option key={f.id} value={f.id}>{f.name}</option>
        ))}
      </select>

      <button
        onClick={handleValidate}
        disabled={!selectedId || loading}
        className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 rounded text-sm font-medium transition-colors"
      >
        <Play size={14} /> {loading ? 'Validating…' : 'Validate'}
      </button>

      {result && (
        <div className="flex flex-col gap-3">
          <div className={`flex items-center gap-2 rounded px-3 py-2 ${
            result.status === 'compliant' ? 'bg-green-900/40 border border-green-700' :
            result.status === 'conditional' ? 'bg-yellow-900/40 border border-yellow-700' :
            'bg-red-900/40 border border-red-700'
          }`}>
            {statusIcon[result.status]}
            <span className="text-sm font-medium">{statusLabel[result.status]}</span>
          </div>

          {result.violations.length > 0 && (
            <div className="flex flex-col gap-2 overflow-y-auto max-h-64">
              <p className="text-xs text-slate-400">{result.violations.length} violation(s):</p>
              {result.violations.map((v, i) => (
                <div key={i} className="bg-slate-700 rounded px-3 py-2 text-xs">
                  <p className="text-red-300 font-medium">{v.type.replace(/-/g, ' ')}</p>
                  <p className="text-slate-400">Rule: {v.ruleId.slice(0, 8)}…</p>
                  <p className="text-slate-400">
                    {v.location.lat.toFixed(4)}, {v.location.lon.toFixed(4)} @ {v.location.altitude}m
                  </p>
                </div>
              ))}
            </div>
          )}

          {result.violations.length === 0 && (
            <p className="text-xs text-green-400">All waypoints pass all active rules.</p>
          )}
        </div>
      )}
    </div>
  );
}
