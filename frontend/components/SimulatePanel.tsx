'use client';

import { useState } from 'react';
import { BarChart2, Play } from 'lucide-react';
import type { Rule, Flight, SimulationResult } from '@/lib/types';

interface Props {
  rules: Rule[];
  flights: Flight[];
  onSimulate: (scenarios: { name: string; ruleIds?: string[]; flightIds?: string[] }[]) => Promise<SimulationResult[]>;
}

export default function SimulatePanel({ rules, flights, onSimulate }: Props) {
  const [results, setResults] = useState<SimulationResult[]>([]);
  const [loading, setLoading] = useState(false);

  async function runBuiltinScenarios() {
    setLoading(true);
    const scenarios = [
      { name: 'Baseline (all rules)' },
      { name: 'No restrictions', ruleIds: [] },
      {
        name: 'Strict (first rule only)',
        ruleIds: rules.slice(0, 1).map((r) => r.id),
      },
    ];
    const res = await onSimulate(scenarios);
    setResults(res);
    setLoading(false);
  }

  const maxTotal = Math.max(...results.map((r) => r.total), 1);

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Policy Simulation</h2>

      <p className="text-xs text-slate-400">
        Runs 3 built-in scenarios against all {flights.length} flight(s) and {rules.length} rule(s).
      </p>

      <button
        onClick={runBuiltinScenarios}
        disabled={loading || flights.length === 0}
        className="flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white py-2 rounded text-sm font-medium transition-colors"
      >
        <Play size={14} /> {loading ? 'Simulating…' : 'Run Scenarios'}
      </button>

      {results.length > 0 && (
        <div className="flex flex-col gap-3">
          {results.map((r) => (
            <div key={r.name} className="bg-slate-700 rounded p-3">
              <div className="flex items-center gap-2 mb-2">
                <BarChart2 size={14} className="text-purple-400" />
                <p className="text-sm font-medium text-white">{r.name}</p>
              </div>
              <p className="text-xs text-slate-400 mb-2">{r.total} flight(s)</p>
              <div className="flex gap-1 h-4 rounded overflow-hidden">
                {r.total > 0 ? (
                  <>
                    <div style={{ width: `${(r.compliant / r.total) * 100}%` }} className="bg-green-500" title={`Compliant: ${r.compliant}`} />
                    <div style={{ width: `${(r.conditional / r.total) * 100}%` }} className="bg-yellow-500" title={`Conditional: ${r.conditional}`} />
                    <div style={{ width: `${(r.violating / r.total) * 100}%` }} className="bg-red-500" title={`Violating: ${r.violating}`} />
                  </>
                ) : (
                  <div className="w-full bg-slate-600" />
                )}
              </div>
              <div className="flex gap-3 mt-1 text-xs">
                <span className="text-green-400">✓ {r.compliant}</span>
                <span className="text-yellow-400">⚠ {r.conditional}</span>
                <span className="text-red-400">✗ {r.violating}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
