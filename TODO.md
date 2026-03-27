# Plant Health FYP To-Do

This file turns the roadmap into concrete implementation work for the current repository.

## Current Focus

### Foundation and data layer

- [ ] choose the database for the project
- [ ] define the initial schema for plants, sensor readings, diagnoses, and alerts
- [ ] replace mock API data with persistent storage
- [ ] add environment variable support for API configuration
- [ ] document local development setup for the database

### Backend API

- [ ] refactor `apps/api/src/server.js` into routes, controllers, and data services
- [ ] add `POST /api/diagnoses` for real diagnosis submissions
- [ ] add create, update, and delete endpoints for plant records
- [ ] add validation for incoming request payloads
- [ ] add basic error-handling middleware

### Web app integration

- [ ] connect dashboard to non-mock backend data
- [ ] connect plants page to persistent plant records
- [ ] connect plant details page to stored metrics and history
- [ ] connect diagnosis page to a real submission endpoint
- [ ] add loading, empty, and error states on all data-driven pages

## Next Build Steps

### Sensor ingestion

- [ ] define the `ESP32` payload format
- [ ] add an API endpoint for sensor device ingestion
- [ ] normalize incoming sensor values before saving
- [ ] map sensor readings to plant or zone records
- [ ] store timestamps for each reading

### Rule-based diagnosis

- [ ] create a rule engine for moisture, temperature, and tank-level checks
- [ ] assign severity levels to generated alerts
- [ ] generate plain-language recommendations from rule outcomes
- [ ] expose diagnosis and alert results through the API
- [ ] show rule-based alerts in the dashboard and plant details pages

### Image diagnosis flow

- [ ] decide how uploaded images will be stored locally or in cloud storage
- [ ] add backend support for image upload
- [ ] connect uploaded images to plant records
- [ ] define the first image-analysis integration path
- [ ] persist image-based diagnosis results

## Later Phases

### Fusion and scoring

- [ ] define a plant health score formula
- [ ] combine sensor findings and image findings into one diagnosis result
- [ ] show a single clear health summary in the UI

### Explanations and recommendations

- [ ] explain why each diagnosis was produced
- [ ] present recommended next actions in simple language
- [ ] keep the explanation output short and useful for non-technical users

### Monitoring and automation

- [ ] add a plant history timeline
- [ ] add notifications or reminders for risky conditions
- [ ] evaluate optional automation for irrigation or alerts

### Testing and presentation

- [ ] add backend API tests
- [ ] add frontend UI tests for core flows
- [ ] measure response time and reliability
- [ ] compare sensor-only, image-only, and fused diagnosis quality
- [ ] prepare demo script and final presentation assets

## Suggested Execution Order

1. database and schema
2. API cleanup and real CRUD
3. web app connection to persistent data
4. sensor ingestion
5. rule-based diagnosis
6. image upload and analysis
7. fusion, scoring, and explanations
8. testing and presentation
