# Plant Health FYP

A web-based plant health monitoring and diagnosis platform that combines sensor readings, image analysis, alerts, and explainable recommendations.

## Current Status

The project is now a real integrated system, not just a frontend prototype.

Implemented now:
- React/Vite web application
- Express/PostgreSQL backend
- plants, zones, and devices CRUD
- sensor reading ingestion
- rule-based sensor diagnosis
- image upload and image diagnosis
- fused health scoring
- alerts and plant timeline history
- 3D farm and sensor monitoring views
- backend-focused automated test suite with `13/13` tests passing

Not part of the current functional core:
- Flutter mobile app
- realtime notifications
- automation/irrigation control
- advanced disease model integration

## Stack

- Frontend: `React`, `Vite`, `react-router-dom`, `three`, `@react-three/fiber`
- Backend: `Node.js`, `Express`
- Database: `PostgreSQL`
- Image analysis: `Jimp`
- Testing: Node built-in `node:test`

## Repository Structure

```text
FYP/
|-- apps/
|   |-- api/       # Express API, DB layer, diagnosis services, tests
|   |-- mobile/    # Placeholder only, future work
|   `-- web/       # React frontend
|-- docs/
|   |-- ARCHITECTURE.md
|   `-- DEMO-SCENARIOS.md
|-- uploads/       # Uploaded plant images
|-- package.json
`-- README.md
```

## Main Features

### Web application

Routes currently implemented:
- `/dashboard`
- `/plants`
- `/plants/:plantId`
- `/diagnosis`
- `/sensors`
- `/farm-view`
- `/sensor-view`
- `/pest-control`

Main frontend behavior:
- dashboard loads real backend metrics, alerts, and diagnoses
- plants page supports real `Add plant` creation
- plant details page can run diagnosis and refresh history
- diagnosis page uploads an image, runs image diagnosis, then attempts fusion
- farm and sensor views load real backend monitoring data
- loading, empty, and failure states are explicit across the major pages

### Backend API

Main API groups:
- `/api/health`
- `/api/dashboard`
- `/api/plants`
- `/api/zones`
- `/api/devices`
- `/api/sensors`
- `/api/farm-view`
- `/api/sensor-view`
- `/api/devices/ingest`
- `/api/diagnoses/sensor`
- `/api/diagnoses/image`
- `/api/diagnoses/fuse`
- `/api/plants/:id/alerts`
- `/api/plants/:id/timeline`
- `/api/plants/:id/images`
- `/api/plants/:id/diagnoses/history`

Backend behavior currently implemented:
- centralized API error handling
- request validation for the main demo-critical flows
- structured error responses
- PostgreSQL-backed repositories
- DB initialization, migrations, and seed scripts

## Diagnosis Flow

### Sensor diagnosis

Sensor readings are stored through `POST /api/devices/ingest`, then interpreted by rule-based logic such as:
- low moisture -> dehydration risk
- high heat + low moisture -> heat stress
- abnormal pH -> nutrient uptake risk
- high EC -> salinity concern
- low NPK -> nutrient deficiency suspicion

### Image diagnosis

The image workflow:
1. upload image to `/api/plants/:id/images`
2. analyze image through `/api/diagnoses/image`
3. detect visible yellowing/stress using HSV-style heuristics

### Fusion

The fusion workflow:
1. fetch latest sensor diagnosis
2. fetch latest image diagnosis
3. combine both through `/api/diagnoses/fuse`
4. compute `healthScore`, `severity`, `likelyCause`, `finalSummary`, and `nextAction`

## Setup

### Requirements

- `Node.js`
- `npm`
- `PostgreSQL`

Use `npm.cmd` in PowerShell if local execution policy blocks `npm.ps1`.

### Install

```powershell
npm.cmd install
```

### Configure environment

Create a root `.env` file with at least:

```env
PORT=4000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/smart_doctor
DATABASE_SSL=false
```

### Initialize database

```powershell
npm.cmd --workspace apps/api run db:init
npm.cmd --workspace apps/api run db:migrate
npm.cmd --workspace apps/api run db:seed
```

### Run backend

```powershell
npm.cmd run dev:api
```

Backend runs on `http://localhost:4000`.

### Run frontend

```powershell
npm.cmd run dev:web
```

Frontend runs on `http://localhost:5173`.

## Tests

Run backend tests:

```powershell
npm.cmd --workspace apps/api run test
```

Current automated coverage includes:
- sensor diagnosis rules
- fusion scoring
- core image diagnosis cases
- critical API validation/error flows

## Documentation

Additional project summaries:
- [Architecture Summary](C:/Users/HP/Desktop/FYP/docs/ARCHITECTURE.md)
- [Demo Scenarios](C:/Users/HP/Desktop/FYP/docs/DEMO-SCENARIOS.md)

Reference proposal material:
- [Fyp.pdf](C:/Users/HP/Desktop/FYP/Fyp.pdf)
- [Roadmap FYP-George Ishak (1).pdf](C:/Users/HP/Desktop/FYP/Roadmap%20FYP-George%20Ishak%20%281%29.pdf)
