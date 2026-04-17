# SkyVion – Visual Drone Rule Engine & Shared Airspace Sandbox

## Quick Start

### 1. Backend
```bash
cd backend
npm install
npm start        # runs on http://localhost:4000
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev      # runs on http://localhost:3000
```

Open http://localhost:3000

---

## Features

- **Rules Panel** – Draw polygon/circle no-fly zones on the map, set altitude limits and time windows. Rules are saved to the backend and rendered as orange overlays.
- **Flights Panel** – Add flight plans via JSON waypoints or load 3 built-in sample scenarios (logistics, agriculture, industrial inspection).
- **Validate Panel** – Select any flight and run automated compliance check against all active rules. Routes color-code green/yellow/red on the map.
- **Simulate Panel** – Run 3 policy scenarios (baseline, no restrictions, strict) and compare compliance rates with a visual bar chart.
- **Export Panel** – Download all rules and flights as machine-readable JSON for UTM integration.

## Architecture

```
frontend/   Next.js 16 + Tailwind + Leaflet (react-leaflet)
backend/    Node.js Express REST API (in-memory store)
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | /api/rules | List rules |
| POST | /api/rules | Create rule |
| DELETE | /api/rules/:id | Delete rule |
| GET | /api/flights | List flights |
| POST | /api/flights | Create flight |
| DELETE | /api/flights/:id | Delete flight |
| POST | /api/validate | Validate waypoints |
| POST | /api/simulate | Run scenario simulation |
| GET | /api/export | Export all data |
| GET | /api/samples | Get sample flight scenarios |
