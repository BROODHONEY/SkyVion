const BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

async function req<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export const api = {
  getRules: () => req('/api/rules'),
  createRule: (body: unknown) => req('/api/rules', { method: 'POST', body: JSON.stringify(body) }),
  deleteRule: (id: string) => req(`/api/rules/${id}`, { method: 'DELETE' }),

  getFlights: () => req('/api/flights'),
  createFlight: (body: unknown) => req('/api/flights', { method: 'POST', body: JSON.stringify(body) }),
  deleteFlight: (id: string) => req(`/api/flights/${id}`, { method: 'DELETE' }),

  validate: (waypoints: unknown) => req('/api/validate', { method: 'POST', body: JSON.stringify({ waypoints }) }),
  simulate: (scenarios: unknown) => req('/api/simulate', { method: 'POST', body: JSON.stringify({ scenarios }) }),
  getSamples: () => req('/api/samples'),
  exportData: () => req('/api/export'),
};
