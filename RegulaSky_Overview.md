# SkyVion – Project Overview

## What is SkyVion?

SkyVion is a browser-based visual rule engine and shared airspace platform built to bring order to India's rapidly growing low-altitude drone ecosystem. It targets industrial corridors like Sriperumbudur and the Chennai region, where logistics, agriculture, and industrial inspection drones operate in an uncoordinated and potentially unsafe manner.

The core problem SkyVion solves is the absence of a shared, machine-readable layer between drone regulations and actual flight operations. Today, regulators publish rules as PDFs and text circulars that software cannot consume directly. Operators plan flights in isolation with no visibility into nearby traffic or applicable restrictions. SkyVion bridges that gap.

## How It Works

At its heart, SkyVion is an interactive map interface — similar to Google Maps — where airspace rules and drone traffic coexist in real time. Users can draw no-fly zones directly on the map, define altitude limits, set time-based restrictions, and instantly see how those rules affect planned flight routes.

The platform has two sides: a **regulator-facing rule engine** and an **operator-facing flight planner**. Regulators draw zones and encode constraints visually. The system converts those drawings into structured JSON — a machine-readable rule format that any UTM (Unmanned Traffic Management) system can consume. Operators upload or draw their flight paths as waypoints, and the system automatically validates each segment against all active rules.

## Key Features

**Rule Encoding** lets users draw polygon or circular zones on the map and attach constraints like maximum altitude (e.g., 120m AGL) or time windows (e.g., restricted 6am–9am). Every rule is stored as a standardized JSON object.

**Flight Compliance Validation** checks each waypoint in a flight plan against every active rule. Results are color-coded on the map — green for compliant segments, yellow for conditional, red for violations — with a detailed breakdown in the sidebar.

**Policy Simulation** runs multiple regulatory scenarios side by side. A regulator can compare a baseline ruleset against a stricter one and immediately see the percentage of flights affected, enabling data-driven policymaking.

**Sample Scenarios** include three pre-built flight templates — logistics delivery, agricultural spraying, and industrial inspection — all routed through the real Sriperumbudur–Chennai corridor (12.97°N to 13.08°N).

**Export** produces a machine-readable JSON bundle of all rules and flight data, ready for integration with external UTM systems.

## Technology

The frontend is built with Next.js, Tailwind CSS, and Leaflet for map rendering. The backend is a lightweight Node.js Express API handling rule storage, flight storage, geospatial validation logic, and simulation. All data is validated server-side using point-in-polygon and Haversine distance algorithms.

SkyVion provides the foundational layer that makes real-time drone traffic management possible: standardized, programmable, and testable airspace rules.
