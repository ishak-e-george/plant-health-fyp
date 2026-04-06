# Phase 2 Completion Record

## Phase Name

Phase 2: Device Connectivity and Data Ingestion Pipeline

## Status

Completed at the software and integration level

## Objective

Introduce the acquisition layer so that the system can receive, store, and expose plant-related telemetry and image inputs through the backend and application views.

## Completed Scope

### Device And Reading Ingestion

The backend supports ingestion of sensor-style readings through a dedicated device ingestion endpoint. Readings are accepted using an `espIdentifier`, validated, linked to the corresponding device, and persisted in PostgreSQL with timestamps.

This ingestion path supports:

- device identifier lookup
- automatic association with linked plant and zone data
- persistent storage of moisture, temperature, humidity, pH, EC, and NPK values
- retrieval of full reading history by plant
- retrieval of the latest reading by plant

### Device Registration And Linking

The platform supports device registration through the device record layer. Devices can be associated with plants and zones and are stored with an ESP-style identifier. This establishes the mapping needed for ingestion to work correctly.

### Image Intake

The platform supports plant image upload through the backend using multipart file upload middleware. Uploaded images are:

- validated as images
- stored in the project uploads directory
- registered in PostgreSQL
- linked to the correct plant and zone
- exposed through backend-served static paths

This means Phase 2 covers both sensor-style telemetry intake and plant image intake.

### Persistence And Retrieval

Both sensor readings and uploaded images are persisted and retrievable through the application. Sensor readings appear in plant-related views and diagnosis flows, while uploaded images can be listed and reused for image diagnosis.

### Timeline Integration

The ingestion layer is connected to the plant-history system. When readings are ingested or images are uploaded, timeline events are created and become part of the plant's longitudinal record.

## Evidence In The Codebase

Representative implementation evidence includes:

- reading ingestion controller: `apps/api/src/controllers/readingsController.js`
- reading persistence: `apps/api/src/repositories/readingsRepository.js`
- reading routes: `apps/api/src/routes/readingsRoutes.js`
- device controller: `apps/api/src/controllers/devicesController.js`
- device routes: `apps/api/src/routes/devicesRoutes.js`
- upload middleware: `apps/api/src/middleware/uploadMiddleware.js`
- plant image persistence: `apps/api/src/repositories/plantImagesRepository.js`
- plant image upload controller: `apps/api/src/controllers/plantsController.js`

## Completion Interpretation

Phase 2 is complete from the perspective of the implemented software platform:

- ingestion endpoints exist
- device-to-plant linking exists
- telemetry is stored correctly
- image intake exists
- readings and images are retrievable through the application

However, this completion should be described carefully in academic writing. The codebase demonstrates that the system supports ESP32-style integration, but the project's current validation relies on backend ingestion and simulated payloads rather than on a fully documented real-world physical hardware deployment.

This does not make the ingestion layer incomplete. It means the software integration is complete, while physical deployment validation may remain outside the demonstrated scope.

## Scope Boundaries

The following items are not required to consider Phase 2 complete:

- advanced diagnosis logic
- multimodal fusion
- weather integration
- actuator-based watering control
- autonomous irrigation
- harvest prediction

Those belong to later phases.

## Final Assessment

Phase 2 is complete at the software and integration level. The project supports end-to-end device-style ingestion, persistent storage of telemetry, image upload intake, retrieval of readings and images, and association of these inputs with the correct plant records. The only limitation is that current validation is based on simulated or manually submitted ingestion rather than a full documented physical ESP32 deployment, which should be described honestly as a scope boundary rather than as a missing software feature.
