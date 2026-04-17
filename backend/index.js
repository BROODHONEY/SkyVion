const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(cors());
app.use(express.json());

// In-memory stores
let rules = [];
let flights = [];

// ─── Helpers ────────────────────────────────────────────────────────────────

/** Point-in-polygon (ray casting) */
function pointInPolygon(point, polygon) {
  const [px, py] = point;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    const intersect =
      yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/** Distance between two lat/lon points in km (Haversine) */
function haversine([lat1, lon1], [lat2, lon2]) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** Check if a waypoint violates a rule */
function checkWaypoint(wp, rule) {
  const violations = [];

  if (rule.geometry.type === 'polygon') {
    if (pointInPolygon([wp.lon, wp.lat], rule.geometry.coordinates)) {
      violations.push({ ruleId: rule.id, type: 'no-fly-zone', location: wp });
    }
  }

  if (rule.geometry.type === 'circle') {
    const dist = haversine([wp.lat, wp.lon], rule.geometry.center);
    if (dist <= rule.geometry.radius / 1000) {
      violations.push({ ruleId: rule.id, type: 'no-fly-zone', location: wp });
    }
  }

  if (rule.constraints.altitudeMin != null && wp.altitude < rule.constraints.altitudeMin) {
    violations.push({ ruleId: rule.id, type: 'altitude-too-low', location: wp });
  }
  if (rule.constraints.altitudeMax != null && wp.altitude > rule.constraints.altitudeMax) {
    violations.push({ ruleId: rule.id, type: 'altitude-too-high', location: wp });
  }

  if (rule.constraints.timeStart && rule.constraints.timeEnd && wp.time) {
    const t = new Date(wp.time).getTime();
    const start = new Date(rule.constraints.timeStart).getTime();
    const end = new Date(rule.constraints.timeEnd).getTime();
    if (t >= start && t <= end) {
      violations.push({ ruleId: rule.id, type: 'time-restriction', location: wp });
    }
  }

  return violations;
}

// ─── Rules API ──────────────────────────────────────────────────────────────

app.get('/api/rules', (req, res) => res.json(rules));

app.post('/api/rules', (req, res) => {
  const rule = { id: uuidv4(), createdAt: new Date().toISOString(), ...req.body };
  rules.push(rule);
  res.status(201).json(rule);
});

app.delete('/api/rules/:id', (req, res) => {
  rules = rules.filter((r) => r.id !== req.params.id);
  res.json({ success: true });
});

// ─── Flights API ─────────────────────────────────────────────────────────────

app.get('/api/flights', (req, res) => res.json(flights));

app.post('/api/flights', (req, res) => {
  const flight = { id: uuidv4(), createdAt: new Date().toISOString(), ...req.body };
  flights.push(flight);
  res.status(201).json(flight);
});

app.delete('/api/flights/:id', (req, res) => {
  flights = flights.filter((f) => f.id !== req.params.id);
  res.json({ success: true });
});

// ─── Validation API ──────────────────────────────────────────────────────────

app.post('/api/validate', (req, res) => {
  const { waypoints } = req.body;
  if (!waypoints || !Array.isArray(waypoints)) {
    return res.status(400).json({ error: 'waypoints array required' });
  }

  const allViolations = [];
  for (const wp of waypoints) {
    for (const rule of rules) {
      allViolations.push(...checkWaypoint(wp, rule));
    }
  }

  const status =
    allViolations.length === 0
      ? 'compliant'
      : allViolations.some((v) => v.type === 'no-fly-zone')
      ? 'violating'
      : 'conditional';

  res.json({ status, violations: allViolations });
});

// ─── Scenario Simulation API ─────────────────────────────────────────────────

app.post('/api/simulate', (req, res) => {
  const { scenarios } = req.body; // array of { name, ruleIds, flightIds }
  if (!scenarios) return res.status(400).json({ error: 'scenarios required' });

  const results = scenarios.map((scenario) => {
    const scenarioRules = scenario.ruleIds
      ? rules.filter((r) => scenario.ruleIds.includes(r.id))
      : rules;

    const scenarioFlights = scenario.flightIds
      ? flights.filter((f) => scenario.flightIds.includes(f.id))
      : flights;

    let compliant = 0, violating = 0, conditional = 0;

    for (const flight of scenarioFlights) {
      const violations = [];
      for (const wp of flight.waypoints || []) {
        for (const rule of scenarioRules) {
          violations.push(...checkWaypoint(wp, rule));
        }
      }
      if (violations.length === 0) compliant++;
      else if (violations.some((v) => v.type === 'no-fly-zone')) violating++;
      else conditional++;
    }

    return {
      name: scenario.name,
      total: scenarioFlights.length,
      compliant,
      conditional,
      violating,
    };
  });

  res.json(results);
});

// ─── Export API ──────────────────────────────────────────────────────────────

app.get('/api/export', (req, res) => {
  res.json({ rules, flights, exportedAt: new Date().toISOString() });
});

// ─── Sample Scenarios ────────────────────────────────────────────────────────

/** Random jitter within ±range */
function jitter(value, range) {
  return parseFloat((value + (Math.random() * 2 - 1) * range).toFixed(6));
}

/** Random integer within [min, max] */
function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

app.get('/api/samples', (req, res) => {
  const now = new Date().toISOString();

  // Base waypoints for each scenario — jitter applied on every request
  const LAT_JITTER = 0.008;  // ~0.8 km
  const LON_JITTER = 0.008;

  const samples = [
    {
      name: 'Logistics Delivery',
      description: 'Last-mile delivery from Sriperumbudur industrial hub toward Chennai',
      waypoints: [
        { lat: jitter(12.9748, LAT_JITTER), lon: jitter(79.9569, LON_JITTER), altitude: randInt(40, 70), time: now },
        { lat: jitter(12.9900, LAT_JITTER), lon: jitter(80.0100, LON_JITTER), altitude: randInt(50, 80), time: now },
        { lat: jitter(13.0100, LAT_JITTER), lon: jitter(80.0700, LON_JITTER), altitude: randInt(55, 85), time: now },
        { lat: jitter(13.0400, LAT_JITTER), lon: jitter(80.1400, LON_JITTER), altitude: randInt(50, 80), time: now },
        { lat: jitter(13.0846, LAT_JITTER), lon: jitter(80.2484, LON_JITTER), altitude: randInt(40, 70), time: now },
      ],
    },
    {
      name: 'Agricultural Spraying',
      description: 'Crop spraying over farmlands west of Sriperumbudur',
      waypoints: [
        { lat: jitter(12.9650, LAT_JITTER), lon: jitter(79.9200, LON_JITTER), altitude: randInt(5, 20), time: now },
        { lat: jitter(12.9680, LAT_JITTER), lon: jitter(79.9350, LON_JITTER), altitude: randInt(5, 20), time: now },
        { lat: jitter(12.9710, LAT_JITTER), lon: jitter(79.9480, LON_JITTER), altitude: randInt(5, 20), time: now },
        { lat: jitter(12.9740, LAT_JITTER), lon: jitter(79.9560, LON_JITTER), altitude: randInt(5, 20), time: now },
        { lat: jitter(12.9760, LAT_JITTER), lon: jitter(79.9650, LON_JITTER), altitude: randInt(5, 20), time: now },
      ],
    },
    {
      name: 'Industrial Inspection',
      description: 'Power line and factory inspection along the Sriperumbudur–Chennai corridor',
      waypoints: [
        { lat: jitter(12.9748, LAT_JITTER), lon: jitter(79.9569, LON_JITTER), altitude: randInt(75, 110), time: now },
        { lat: jitter(13.0000, LAT_JITTER), lon: jitter(80.0200, LON_JITTER), altitude: randInt(80, 115), time: now },
        { lat: jitter(13.0200, LAT_JITTER), lon: jitter(80.0900, LON_JITTER), altitude: randInt(85, 120), time: now },
        { lat: jitter(13.0500, LAT_JITTER), lon: jitter(80.1700, LON_JITTER), altitude: randInt(80, 115), time: now },
        { lat: jitter(13.0846, LAT_JITTER), lon: jitter(80.2484, LON_JITTER), altitude: randInt(75, 110), time: now },
      ],
    },
  ];
  res.json(samples);
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`SkyVion backend running on port ${PORT}`));
