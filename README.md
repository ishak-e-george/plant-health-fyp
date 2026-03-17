# Plant Health FYP

An AI-assisted plant health platform for farmers and home gardeners.

This final year project aims to combine sensor readings, plant image analysis, and clear recommendations in one simple system. The goal is not just to detect plant problems, but to help users understand what is happening and what they should do next.

## Project Goal

Many farmers and home gardeners struggle with:

- delayed detection of plant stress or disease
- confusing sensor data with no clear action
- difficulty interpreting visible symptoms on leaves or stems
- lack of a simple record of plant history and past issues

This project addresses that by building a system that can:

- collect sensor data from `ESP` devices
- allow users to upload plant images
- analyze plant condition using a diagnosis flow
- present alerts and care suggestions in plain language
- keep a simple plant history for monitoring over time

## Current Stack

- `React` + `Vite` for the web frontend
- `Node.js` + `Express` for the backend API
- planned `Flutter` mobile app as a second client later

## Why This Architecture

The backend is shared between the web and mobile apps.

That means:

- the diagnosis logic is written once
- sensor APIs are written once
- plant records are managed in one place
- Flutter can be added later without rebuilding the backend

This is the right structure for an FYP because it shows full-stack system design, not just UI work.

## Current Project Structure

```text
FYP/
├── apps/
│   ├── api/        # Express backend
│   ├── mobile/     # Placeholder for future Flutter app
│   └── web/        # React frontend
├── Fyp.pdf
├── Roadmap FYP-George Ishak (1).pdf
├── package.json
└── README.md
```

## Current Features

### Web Frontend

The React app currently includes:

- dashboard page
- plant records page
- plant details page
- diagnosis page
- sensors page

The dashboard is designed to be easy for non-technical users to scan visually. It currently includes:

- summary cards
- weekly moisture trend chart
- overall health ring
- daily tasks
- health alerts
- recent diagnosis results

### Backend API

The Express API currently includes sample endpoints for:

- `/api/health`
- `/api/dashboard`
- `/api/plants`
- `/api/plants/:id`
- `/api/sensors`
- `/api/diagnoses`

At this stage, these endpoints return mock data so the frontend can be developed cleanly before database and hardware integration.

## Pages Overview

### 1. Dashboard

Purpose:

- show the overall condition of the garden or farm at a glance
- help users quickly identify what needs action

Current content:

- total tracked plants
- connected sensors
- active alerts
- daily water usage
- moisture trend chart
- health overview ring
- priority tasks
- plant alerts
- recent diagnoses

### 2. Plants

Purpose:

- give users a simple list of plants under care
- make it easy to open an individual plant record

Current content:

- plant name
- location
- moisture value
- last updated time
- status badge

### 3. Plant Details

Purpose:

- focus on one plant at a time
- show users what is happening and what they should do next

Current content:

- plant variety
- location
- health score
- summary of condition
- current environmental readings
- recommended care tips
- recent activity log

### 4. Diagnosis

Purpose:

- let the user submit plant information for analysis

Current content:

- plant name input
- symptoms input
- image upload area
- image preview
- recent diagnosis results

### 5. Sensors

Purpose:

- display connected sensor readings in a clear visual way

Current content:

- moisture readings
- temperature reading
- tank level
- state labels such as `Good`, `Low`, and `Refill soon`

## Setup Instructions

## Requirements

- `Node.js` installed
- `npm` available

On this machine, use `npm.cmd` in PowerShell because `npm.ps1` is blocked by execution policy.

## Installation

```powershell
npm.cmd install
```

## Run The Backend

```powershell
npm.cmd run dev:api
```

Expected result:

- Express API starts on `http://localhost:4000`

## Run The Frontend

Open a second terminal in the same folder:

```powershell
npm.cmd run dev:web
```

Expected result:

- Vite dev server starts on `http://localhost:5173`

## Open In Browser

Use these routes:

- `http://localhost:5173/dashboard`
- `http://localhost:5173/plants`
- `http://localhost:5173/diagnosis`
- `http://localhost:5173/sensors`

## Build The Frontend

```powershell
npm.cmd run build:web
```

## Development Roadmap

This roadmap is based on the FYP outline and the project direction already discussed.

### Phase 1: Core web app and backend foundation

Target:

- create the React frontend
- create the Express backend
- define shared project structure
- build the first usable pages

Status:

- in progress

Completed so far:

- monorepo-style workspace created
- React app scaffolded
- Express API scaffolded
- multi-page frontend added
- basic dashboard and plant flows added

### Phase 2: ESP integration and live data ingestion

Target:

- receive live data from sensor devices
- define backend route or ingestion service for readings
- normalize sensor values before saving

Planned work:

- connect `ESP32` sensor payloads to Express
- design sensor schema
- store readings with timestamp and plant or zone mapping

### Phase 3: Rule-based sensor diagnosis engine

Target:

- infer simple plant problems from sensor values

Examples:

- low moisture -> needs watering
- high heat + low moisture -> heat stress risk
- abnormal tank level -> irrigation warning

Planned work:

- create rules engine
- generate alert severity
- expose recommendations in simple language

### Phase 4: Image analysis integration

Target:

- allow image-based inspection for visible issues

Planned work:

- image upload backend
- image storage strategy
- disease or stress detection model integration
- connect model result to plant records

### Phase 5: Fusion and plant health scoring

Target:

- combine image findings and sensor signals into one result

Planned work:

- define health score formula
- compare image-only, sensor-only, and fused diagnosis
- show one clear user-facing diagnosis result

### Phase 6: Explanation and recommendation engine

Target:

- explain why the system reached a conclusion
- recommend what the user should do next

Important note:

- explanations must stay simple and useful
- avoid using `RAG` or LLM features unless they clearly improve the system

### Phase 7: Monitoring and optional automation

Target:

- improve history tracking and monitoring
- optionally trigger watering or reminders

Planned work:

- plant history timeline
- notification system
- optional automation controls

### Phase 8: Testing, evaluation, and final presentation

Target:

- validate system quality
- prepare the final academic presentation

Evaluation should include:

- diagnosis accuracy
- comparison between image-only and fused approaches
- usability feedback
- system response time
- demonstration reliability

## Recommended Next Steps

The most practical next build order is:

1. add persistent storage with a database
2. connect live sensor ingestion
3. add real diagnosis submission API
4. store uploaded images
5. connect image analysis model
6. implement health scoring and recommendations
7. build Flutter mobile client after API stability

## Suggested Database Entities

When you move beyond mock data, the first entities should be:

- users
- plants
- plant_readings
- diagnoses
- alerts
- care_actions
- uploaded_images

## What Makes This A Strong FYP

This project is strong because it combines:

- full-stack development
- IoT integration
- applied AI
- decision support
- user-focused interface design

The key to making it excellent is to keep the scope controlled and make the core flow work end to end:

1. sensor or image input
2. diagnosis
3. explanation
4. action recommendation
5. saved history

## Important Notes

- keep the first version simple
- do not overbuild the mobile app before the backend is stable
- avoid adding advanced AI features only for presentation value
- focus on a strong core diagnosis workflow

## Included Reference Files

These files are currently included in the repository:

- [Fyp.pdf](C:/Users/HP/Desktop/FYP/Fyp.pdf)
- [Roadmap FYP-George Ishak (1).pdf](C:/Users/HP/Desktop/FYP/Roadmap%20FYP-George%20Ishak%20%281%29.pdf)

They contain the original proposal and roadmap material that this repository is based on.
