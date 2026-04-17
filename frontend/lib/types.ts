export interface Waypoint {
  lat: number;
  lon: number;
  altitude: number;
  time?: string;
}

export interface Rule {
  id: string;
  name: string;
  description?: string;
  createdAt?: string;
  geometry: {
    type: 'polygon' | 'circle';
    coordinates?: [number, number][]; // [lon, lat] pairs for polygon
    center?: [number, number];        // [lat, lon] for circle
    radius?: number;                  // meters
  };
  constraints: {
    altitudeMin?: number;
    altitudeMax?: number;
    timeStart?: string;
    timeEnd?: string;
  };
}

export interface Flight {
  id: string;
  name: string;
  operator?: string;
  createdAt?: string;
  waypoints: Waypoint[];
}

export interface Violation {
  ruleId: string;
  type: 'no-fly-zone' | 'altitude-too-low' | 'altitude-too-high' | 'time-restriction';
  location: Waypoint;
}

export interface ValidationResult {
  status: 'compliant' | 'conditional' | 'violating';
  violations: Violation[];
}

export interface SimulationScenario {
  name: string;
  ruleIds?: string[];
  flightIds?: string[];
}

export interface SimulationResult {
  name: string;
  total: number;
  compliant: number;
  conditional: number;
  violating: number;
}

export type ActivePanel = 'rules' | 'flights' | 'validate' | 'simulate' | 'export';
