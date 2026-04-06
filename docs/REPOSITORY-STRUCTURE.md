# Repository Structure

## Recommended Final Folder Structure

```text
smart-doctor/
|
+-- apps/
|   +-- api/
|   |   +-- package.json
|   |   +-- test/
|   |   |   +-- sensorDiagnosisService.test.js
|   |   |   +-- fusionService.test.js
|   |   |   +-- imageDiagnosisService.test.js
|   |   |   `-- apiValidation.test.js
|   |   `-- src/
|   |       +-- app.js
|   |       +-- config/
|   |       +-- controllers/
|   |       +-- db/
|   |       +-- middleware/
|   |       +-- repositories/
|   |       +-- routes/
|   |       +-- services/
|   |       `-- utils/
|   +-- web/
|   |   +-- package.json
|   |   `-- src/
|   |       +-- App.jsx
|   |       +-- components/
|   |       +-- pages/
|   |       +-- hooks/
|   |       +-- api/
|   |       +-- assets/
|   |       `-- styles.css
|   `-- mobile/
|       `-- README.md
|
+-- docs/
|   +-- ARCHITECTURE.md
|   +-- DEMO-SCENARIOS.md
|   +-- AI-UPGRADE-SPEC.md
|   +-- PHASE-1-COMPLETION.md
|   +-- PHASE-2-COMPLETION.md
|   +-- PHASE-3-COMPLETION.md
|   +-- PHASE-4-COMPLETION.md
|   +-- PHASE-5-COMPLETION.md
|   +-- PHASE-6-COMPLETION.md
|   +-- PHASE-7-COMPLETION.md
|   +-- PHASE-8-COMPLETION.md
|   +-- PHASE-9-COMPLETION.md
|   +-- PHASE-10-COMPLETION.md
|   +-- PHASE-11-COMPLETION.md
|   `-- REPOSITORY-STRUCTURE.md
|
+-- screenshots/
|   +-- 01-dashboard.png
|   +-- 02-plants-list.png
|   +-- 03-basil-healthy.png
|   +-- 04-tomato-warning.png
|   +-- 05-rose-fused-critical.png
|   +-- 06-diagnosis-flow.png
|   +-- 07-sensors.png
|   +-- 08-farm-view.png
|   `-- 09-sensor-view.png
|
+-- scripts/
|   `-- capture-screenshots.ps1
|
+-- uploads/
|
+-- README.md
+-- TODO.md
+-- REPORT-MATERIAL.md
+-- FINAL-TODO-CHECKLIST.md
+-- PHASE-12-PLAN.md
+-- PHASE-12-STATUS.md
+-- TODAY-PLAN.md
+-- VIVA-QA.md
`-- .gitignore
```

## Notes

- `apps/api` is the main backend application and diagnosis pipeline.
- `apps/web` is the primary user-facing delivery layer of the current prototype.
- `apps/mobile` remains a placeholder until the required Flutter build begins.
- `docs` contains architecture, demo, AI-upgrade, and phase-completion records.
- `screenshots` contains final report and presentation evidence.
- `scripts` contains helper automation such as screenshot capture.
- `uploads` stores plant images used during diagnosis workflows.

## Current Alignment

The repository already matches this structure closely. The only deliberate alignment additions made at this stage were:

- `apps/web/src/api/`
- `apps/web/src/assets/`

These folders were added as safe placeholders so the frontend structure is ready for future API wrappers and static assets without requiring a risky late-stage reorganization.
