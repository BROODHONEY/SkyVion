'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState, useCallback } from 'react';
import { Map, Plane, ShieldCheck, BarChart2, Download, Menu, X } from 'lucide-react';
import { api } from '@/lib/api';
import type { Rule, Flight, ValidationResult, ActivePanel } from '@/lib/types';
import RulesPanel from '@/components/RulesPanel';
import FlightsPanel from '@/components/FlightsPanel';
import ValidatePanel from '@/components/ValidatePanel';
import SimulatePanel from '@/components/SimulatePanel';
import ExportPanel from '@/components/ExportPanel';

// Dynamic import to avoid SSR issues with Leaflet
const MapView = dynamic(() => import('@/components/MapView'), { ssr: false });

const NAV_ITEMS: { id: ActivePanel; label: string; icon: React.ReactNode }[] = [
  { id: 'rules', label: 'Rules', icon: <Map size={16} /> },
  { id: 'flights', label: 'Flights', icon: <Plane size={16} /> },
  { id: 'validate', label: 'Validate', icon: <ShieldCheck size={16} /> },
  { id: 'simulate', label: 'Simulate', icon: <BarChart2 size={16} /> },
  { id: 'export', label: 'Export', icon: <Download size={16} /> },
];

export default function Home() {
  const [rules, setRules] = useState<Rule[]>([]);
  const [flights, setFlights] = useState<Flight[]>([]);
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [activePanel, setActivePanel] = useState<ActivePanel>('rules');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [drawingMode, setDrawingMode] = useState<'none' | 'polygon' | 'circle'>('none');
  const [pendingCoords, setPendingCoords] = useState<[number, number][]>([]);

  useEffect(() => {
    api.getRules().then((r) => setRules(r as Rule[])).catch(() => {});
    api.getFlights().then((f) => setFlights(f as Flight[])).catch(() => {});
  }, []);

  const handleMapClick = useCallback((lat: number, lon: number) => {
    if (drawingMode === 'polygon') {
      setPendingCoords((prev) => [...prev, [lon, lat]]);
    } else if (drawingMode === 'circle') {
      setPendingCoords([[lon, lat]]);
    }
  }, [drawingMode]);

  async function addRule(rule: Omit<Rule, 'id' | 'createdAt'>) {
    const created = await api.createRule(rule) as Rule;
    setRules((prev) => [...prev, created]);
  }

  async function deleteRule(id: string) {
    await api.deleteRule(id);
    setRules((prev) => prev.filter((r) => r.id !== id));
  }

  async function addFlight(flight: Omit<Flight, 'id' | 'createdAt'>) {
    const created = await api.createFlight(flight) as Flight;
    setFlights((prev) => [...prev, created]);
  }

  async function deleteFlight(id: string) {
    await api.deleteFlight(id);
    setFlights((prev) => prev.filter((f) => f.id !== id));
  }

  async function loadSamples() {
    const samples = await api.getSamples() as { name: string; waypoints: Flight['waypoints'] }[];
    for (const s of samples) {
      const created = await api.createFlight({ name: s.name, waypoints: s.waypoints }) as Flight;
      setFlights((prev) => [...prev, created]);
    }
  }

  async function validate(waypoints: Flight['waypoints']) {
    const result = await api.validate(waypoints) as ValidationResult;
    setValidationResult(result);
    return result;
  }

  async function simulate(scenarios: Parameters<typeof api.simulate>[0]) {
    return api.simulate(scenarios) as ReturnType<typeof api.simulate>;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-900">
      {/* Header */}
      <div className="fixed top-0 left-0 right-0 z-50 flex items-center gap-3 px-4 py-3 bg-slate-900 border-b border-slate-700">
        <button onClick={() => setSidebarOpen((v) => !v)} className="text-slate-400 hover:text-white transition-colors">
          {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-orange-500 rounded flex items-center justify-center">
            <Map size={14} className="text-white" />
          </div>
          <span className="font-bold text-white text-sm">SkyVion</span>
          <span className="text-xs text-slate-400 hidden sm:block">Visual Drone Rule Engine</span>
        </div>
        <div className="ml-auto flex items-center gap-2 text-xs text-slate-400">
          <span>{rules.length} rules</span>
          <span>·</span>
          <span>{flights.length} flights</span>
          {drawingMode !== 'none' && (
            <>
              <span>·</span>
              <span className="text-orange-400 animate-pulse">Drawing {drawingMode}…</span>
            </>
          )}
        </div>
      </div>

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-12 bottom-0 z-40 flex flex-col bg-slate-800 border-r border-slate-700 transition-all duration-200 ${sidebarOpen ? 'w-72' : 'w-0 overflow-hidden'}`}
      >
        {/* Nav tabs */}
        <div className="flex border-b border-slate-700">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => setActivePanel(item.id)}
              className={`flex-1 flex flex-col items-center gap-1 py-2 text-xs transition-colors ${activePanel === item.id ? 'text-orange-400 border-b-2 border-orange-400' : 'text-slate-400 hover:text-slate-200'}`}
              title={item.label}
            >
              {item.icon}
              <span className="hidden sm:block">{item.label}</span>
            </button>
          ))}
        </div>

        {/* Panel content */}
        <div className="flex-1 overflow-y-auto p-4">
          {activePanel === 'rules' && (
            <RulesPanel
              rules={rules}
              onAdd={addRule}
              onDelete={deleteRule}
              drawingMode={drawingMode}
              setDrawingMode={setDrawingMode}
              pendingCoords={pendingCoords}
              setPendingCoords={setPendingCoords}
            />
          )}
          {activePanel === 'flights' && (
            <FlightsPanel
              flights={flights}
              onAdd={addFlight}
              onDelete={deleteFlight}
              onLoadSample={loadSamples}
            />
          )}
          {activePanel === 'validate' && (
            <ValidatePanel
              flights={flights}
              onValidate={validate}
              result={validationResult}
            />
          )}
          {activePanel === 'simulate' && (
            <SimulatePanel
              rules={rules}
              flights={flights}
              onSimulate={simulate as Parameters<typeof SimulatePanel>[0]['onSimulate']}
            />
          )}
          {activePanel === 'export' && (
            <ExportPanel
              rules={rules}
              flights={flights}
              onExport={api.exportData}
            />
          )}
        </div>
      </aside>

      {/* Map */}
      <main className={`flex-1 mt-12 transition-all duration-200 ${sidebarOpen ? 'ml-72' : 'ml-0'}`}>
        <MapView
          rules={rules}
          flights={flights}
          violations={validationResult?.violations ?? []}
          drawingMode={drawingMode}
          onMapClick={handleMapClick}
        />
      </main>
    </div>
  );
}
