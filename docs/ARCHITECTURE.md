# Architecture Summary

## System shape

The project is a monorepo with:
- `apps/web`: React frontend
- `apps/api`: Express backend
- `apps/mobile`: placeholder only, not part of the current core

The web app is the primary client. The backend owns diagnosis logic, persistence, alerts, and monitoring data.

## Frontend

The frontend is a React/Vite single-page application with route-based pages for:
- dashboard
- plants list
- plant details
- diagnosis
- sensors
- farm view
- sensor view

The frontend fetches backend data directly from the Express API and now includes explicit loading, empty, and failure states across the main screens.

## Backend

The backend is organized into:
- `routes`
- `controllers`
- `repositories`
- `services`
- `db`
- `middleware`
- `utils`

Responsibilities:
- expose REST endpoints
- validate requests
- store and query PostgreSQL data
- run diagnosis logic
- create alerts and timeline events
- return structured error responses

## Database

Main data entities:
- `zones`
- `plants`
- `devices`
- `sensor_readings`
- `plant_images`
- `sensor_diagnoses`
- `image_diagnoses`
- `fused_diagnoses`
- `alerts`
- `plant_timeline_events`

The current system is PostgreSQL-backed for the main operational flows.

## Diagnosis pipeline

### Sensor path

1. ESP or simulated device sends payload to `POST /api/devices/ingest`
2. backend resolves the device and stores a reading
3. `POST /api/diagnoses/sensor` interprets the latest reading
4. diagnosis is saved and can create alerts/timeline entries

### Image path

1. user uploads image to `POST /api/plants/:id/images`
2. image file is stored in `uploads/`
3. `POST /api/diagnoses/image` analyzes the image using color-based heuristics
4. image diagnosis is saved and can create alerts/timeline entries

### Fusion path

1. backend loads latest sensor diagnosis
2. backend loads latest image diagnosis
3. `POST /api/diagnoses/fuse` computes:
   - `healthScore`
   - `severity`
   - `likelyCause`
   - `finalSummary`
   - `confidence`
   - `nextAction`
4. fused diagnosis is saved and surfaced in dashboard and plant details

## Plant medical record flow

For each plant, the system can show:
- latest readings
- latest diagnosis status
- alerts
- diagnosis history
- timeline of important events

This is the main “explainable record” view for demo and academic presentation.
