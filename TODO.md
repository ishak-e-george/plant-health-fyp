# Smart Doctor To-Do

This to-do list follows the approved FYP execution plan and should be used as the working master checklist.

## Project Identity

- [ ] final title locked
- [ ] final one-sentence definition locked
- [ ] target users locked
- [ ] final core scope locked
- [ ] future work separated from core scope
- [ ] final academic positioning locked

## Current State

- [x] React frontend scaffolded
- [x] Express API scaffolded
- [x] multi-page frontend prototype built
- [x] Farm View and Sensor View prototype interactions built
- [ ] backend still uses mock responses
- [ ] PostgreSQL is not fully connected end to end yet
- [ ] CRUD is not DB-backed yet
- [ ] ESP32 ingestion is not live yet
- [ ] sensor diagnosis is not implemented yet
- [ ] image diagnosis is not implemented yet
- [ ] fusion is not implemented yet
- [ ] plant medical records flow is not implemented yet
- [ ] Flutter app is not implemented yet

## Phase 0: Scope Freeze and Architecture Freeze

### Scope lock

- [ ] write one-page scope lock document
- [ ] confirm final title
- [ ] confirm final one-sentence definition
- [ ] confirm target users as home gardeners and small-scale growers
- [ ] confirm core scope
- [ ] confirm future work list
- [ ] confirm final system positioning as a multimodal decision-support system

### Done criteria

- [ ] the project can be explained in one paragraph without mentioning unnecessary features

## Phase 1: Backend and Database Foundation

### Backend skeleton

- [ ] finalize backend structure under `config`, `db`, `routes`, `controllers`, `services`, `repositories`, `validators`, `middleware`, and `server`
- [ ] refactor `apps/api/src/server.js`
- [ ] add central error-handling middleware
- [ ] add request validation
- [ ] add database access layer

### PostgreSQL setup

- [ ] finalize `.env` database connection
- [ ] verify PostgreSQL connection from the API
- [ ] run schema initialization successfully
- [ ] document local DB setup steps

### Core schema

- [ ] create `users`
- [ ] create `zones`
- [ ] create `plants`
- [ ] create `devices`
- [ ] create `sensor_readings`
- [ ] create `plant_images`
- [ ] create `sensor_diagnoses`
- [ ] create `image_diagnoses`
- [ ] create `fused_diagnoses`
- [ ] create `alerts`
- [ ] create `plant_timeline_events`

### Basic API

- [ ] implement plants CRUD
- [ ] implement zones CRUD
- [ ] implement devices CRUD

### Deliverable

- [ ] running backend connected to PostgreSQL with real tables and CRUD endpoints

### Done criteria

- [ ] DB runs
- [ ] schema is created
- [ ] plants can be created, read, updated, and deleted
- [ ] zones can be created, read, updated, and deleted
- [ ] devices can be created, read, updated, and deleted
- [ ] frontend can fetch plants, zones, and devices from the backend
- [ ] mock data is no longer required for those entities

## Phase 2: Frontend Connection and Monitoring Foundation

### React pages connected to real API

- [ ] connect Dashboard to live backend data
- [ ] connect Plants list to DB-backed records
- [ ] connect Plant Details to DB-backed records
- [ ] connect Devices/settings to live backend data
- [ ] add basic readings/history shell

### Monitoring views

- [ ] load Farm View zones from backend data
- [ ] load Sensor View nodes from backend data
- [ ] keep Farm View layout based on predefined zones
- [ ] keep displayed health driven by backend logic

### Deliverable

- [ ] real web app shell using live backend data instead of mock responses

### Done criteria

- [ ] plants appear from DB
- [ ] zones appear from DB
- [ ] devices appear from DB
- [ ] Farm View renders configured zones
- [ ] Sensor View renders device nodes and state
- [ ] Plant Details opens from real plant records

## Phase 3: ESP32 Ingestion and Sensor Pipeline

### Ingestion API

- [ ] implement `POST /api/devices/ingest`
- [ ] define final payload format
- [ ] include device identifier
- [ ] include plant, device, or zone reference
- [ ] include timestamp
- [ ] include moisture
- [ ] include temperature
- [ ] include humidity
- [ ] include pH
- [ ] include EC
- [ ] include NPK
- [ ] include optional extra readings if needed

### Backend ingestion responsibilities

- [ ] validate payload
- [ ] resolve the device
- [ ] store reading in `sensor_readings`
- [ ] connect reading to plant, zone, and device
- [ ] return success and failure responses clearly

### Readings API

- [ ] add latest reading endpoint
- [ ] add readings history endpoint
- [ ] connect dashboard to latest readings

### Deliverable

- [ ] live or simulated ESP32 readings stored in PostgreSQL and visible in the dashboard

### Done criteria

- [ ] device sends data successfully
- [ ] reading is stored correctly
- [ ] latest reading endpoint works
- [ ] readings history endpoint works
- [ ] dashboard updates when readings are added

## Phase 4: Rule-Based Sensor Diagnosis

### Sensor diagnosis engine

- [ ] interpret moisture
- [ ] interpret pH
- [ ] interpret EC
- [ ] interpret NPK
- [ ] interpret temperature
- [ ] interpret humidity if used

### Example rules

- [ ] low moisture -> dehydration risk
- [ ] high heat + low moisture -> heat stress
- [ ] abnormal pH -> nutrient uptake risk
- [ ] EC issue -> salinity or nutrient concentration concern
- [ ] nutrient imbalance -> deficiency suspicion

### Sensor diagnosis output

- [ ] store `label`
- [ ] store `severity`
- [ ] store `evidence`
- [ ] store `recommendation`
- [ ] store `confidence`

### API

- [ ] implement `POST /api/diagnoses/sensor`
- [ ] implement `GET /api/plants/:id/diagnoses/latest`
- [ ] implement `GET /api/plants/:id/diagnoses/history`

### Deliverable

- [ ] sensor-only diagnosis cards and sensor-based alerts

### Done criteria

- [ ] readings can be transformed into diagnosis results
- [ ] diagnoses are stored in DB
- [ ] latest diagnosis shows on dashboard
- [ ] at least 5 to 8 meaningful rule cases are implemented and testable

## Phase 5: Image Upload and Image Diagnosis

### Image ingestion

- [ ] support upload from dashboard
- [ ] prepare optional ESP32-CAM input path
- [ ] store image metadata in `plant_images`

### Image analysis

- [ ] implement HSV chlorosis or yellowing analysis first
- [ ] optionally integrate a pretrained disease or stress model

### Image diagnosis output

- [ ] store `issue_label`
- [ ] store `confidence`
- [ ] store `visual_notes`
- [ ] store `recommendation`
- [ ] store `hsv_yellowing_score` if used

### API

- [ ] implement `POST /api/plants/:id/images`
- [ ] implement `GET /api/plants/:id/images`
- [ ] implement `POST /api/diagnoses/image`

### Deliverable

- [ ] image-based issue detection visible on the dashboard

### Done criteria

- [ ] image upload works
- [ ] image is linked to the correct plant
- [ ] image diagnosis result is stored
- [ ] Plant Details shows image plus diagnosis
- [ ] chlorosis, yellowing, or stress detection can be demonstrated clearly

## Phase 6: Fusion and Health Scoring

### Fusion engine

- [ ] combine sensor diagnosis
- [ ] combine image diagnosis
- [ ] include recent trends if useful

### Fusion output

- [ ] generate `health_score`
- [ ] generate `severity`
- [ ] generate `final_summary`
- [ ] generate `likely_cause`
- [ ] generate `next_action`
- [ ] generate `confidence`

### Health scoring

- [ ] start score from `100`
- [ ] subtract penalties for moisture issues
- [ ] subtract penalties for pH issues
- [ ] subtract penalties for EC issues
- [ ] subtract penalties for NPK issues
- [ ] subtract penalties for yellowing or image stress
- [ ] subtract penalties for disease or pest signal
- [ ] subtract penalties for unresolved repeated alerts
- [ ] implement score bands for Healthy, Mild concern, Warning, and Critical

### API

- [ ] implement `POST /api/diagnoses/fuse`
- [ ] expose latest fused diagnosis endpoint
- [ ] expose diagnosis history endpoint

### Deliverable

- [ ] single unified plant health result

### Done criteria

- [ ] one plant can show sensor result, image result, and fused result
- [ ] Farm View can display fused plant or zone health
- [ ] Plant Details shows current final health state
- [ ] fusion logic is deterministic and explainable

## Phase 7: Explanation, Alerts, and Plant Medical Record

### Explanation layer

- [ ] convert structured diagnosis results into short explanation
- [ ] generate likely reason
- [ ] generate recommended action
- [ ] keep output grounded
- [ ] use template-based explanation first
- [ ] only consider lightweight RAG if the rest is already stable

### Alerts

- [ ] store alert type
- [ ] store severity
- [ ] store message
- [ ] store read and unread state
- [ ] expose alerts in the API

### Plant medical record

- [ ] include plant profile
- [ ] include zone
- [ ] include latest reading
- [ ] include reading history
- [ ] include image history
- [ ] include sensor diagnosis history
- [ ] include image diagnosis history
- [ ] include fused diagnosis history
- [ ] include alert history
- [ ] include timeline of important events

### Deliverable

- [ ] plant medical record page and usable recommendation flow

### Done criteria

- [ ] every important diagnosis creates history
- [ ] alerts appear in dashboard
- [ ] plant timeline exists
- [ ] recommendation text is visible and grounded in diagnosis results
- [ ] one full plant case can be traced historically

## Phase 8: Realtime, Mobile Extras, and Polish

### Nice-to-have additions

- [ ] configure Firebase realtime updates
- [ ] configure push notifications
- [ ] build lightweight Flutter companion app
- [ ] polish dashboard UI
- [ ] improve trend views
- [ ] optionally simulate irrigation suggestions or relay actions

### Important rule

- [ ] keep the web app as the main interface
- [ ] keep the mobile app as a companion only

### Deliverable

- [ ] polished demo-ready prototype

### Done criteria

- [ ] realtime update or notification path works
- [ ] mobile companion can show plant status and alerts if included
- [ ] UI is stable enough for demo and screenshots

## Phase 9: Testing, Evaluation, and Final Demo Package

### Evaluation items

- [ ] compare sensor-only vs image-only vs fused diagnosis
- [ ] measure data-ingestion reliability
- [ ] measure alert responsiveness
- [ ] measure usefulness of recommendations
- [ ] measure diagnosis-to-dashboard latency
- [ ] collect basic user feedback

### Final package

- [ ] prepare 3 to 5 fixed demo scenarios
- [ ] prepare screenshots of each main page
- [ ] prepare one end-to-end use case
- [ ] prepare evaluation table
- [ ] prepare limitations section
- [ ] prepare future work section

### Deliverable

- [ ] final prototype
- [ ] evaluation summary
- [ ] presentation and demo materials

### Done criteria

- [ ] full plant journey can be demoed from input to diagnosis to fusion to recommendation to history
- [ ] core scope and future work can be explained clearly
- [ ] project can be defended as a multimodal decision-support system

## Priority Protection Order

- [ ] PostgreSQL and backend foundation
- [ ] CRUD and monitoring pages from DB
- [ ] ESP32 ingestion
- [ ] sensor diagnosis
- [ ] image diagnosis
- [ ] fusion and health score
- [ ] alerts and plant medical record
- [ ] explanations and recommendations
- [ ] Firebase realtime
- [ ] Flutter mobile
- [ ] automation simulation
