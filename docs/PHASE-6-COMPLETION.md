# Phase 6 Completion Record

## Phase Name

Phase 6: Explanation, Recommendation, and Alerting Layer

## Status

Completed

## Objective

Translate technical diagnosis outputs into user-facing decision-support artifacts so that plant-health results become understandable, actionable, and useful for non-expert users.

## Completed Scope

### Explanation Layer

The project includes a dedicated explanation service that converts plant-monitoring snapshots into readable decision-support output. Instead of leaving the user with raw diagnosis labels or scores alone, the platform constructs a structured explanation that includes:

- what happened
- likely reason
- supporting evidence
- recommended actions
- confidence note

This creates a clear bridge between system reasoning and user understanding.

### Recommendation Generation

The platform produces recommendation text from available diagnosis evidence. Recommendations can be derived from:

- fused diagnosis output
- image diagnosis output
- sensor diagnosis output
- direct monitoring context such as low moisture or stress conditions

This allows the system to provide practical next steps rather than only descriptive status.

### Care Guidance In Monitoring Snapshots

The plant monitoring layer also produces user-facing care guidance, including:

- summary text
- health score interpretation
- care tips
- activity summary
- recommendation text

This means explanations are not limited to one endpoint; they are integrated into the platform's overall plant record behavior.

### Alert Generation

The system includes alert creation logic that converts non-healthy diagnosis states into persistent alert records. Alerts are generated for:

- sensor diagnosis results
- image diagnosis results
- fused diagnosis results

Alert records are stored in PostgreSQL, linked to the relevant plant, and exposed through backend endpoints and frontend views.

### Timeline Integration

Explanation and alerting are connected to the plant history model. Diagnosis-related actions generate timeline events, allowing the user to understand not only the current plant state but also the sequence of events that produced it.

### Frontend Support

The resulting recommendation, explanation, and alert data are surfaced through the plant details and dashboard experience. This allows the explanation layer to function as part of the user-facing workflow rather than only a backend utility.

## Evidence In The Codebase

Representative implementation evidence includes:

- explanation service: `apps/api/src/services/explanationService.js`
- alert and timeline helper service: `apps/api/src/services/plantHistoryService.js`
- alerts persistence: `apps/api/src/repositories/alertsRepository.js`
- alerts controller: `apps/api/src/controllers/alertsController.js`
- monitoring snapshot generation: `apps/api/src/repositories/plantMonitoringRepository.js`

## Scope Boundaries

The explanation and recommendation layer is complete for the current prototype scope. It is based on structured backend logic and diagnosis outputs rather than on large language generation or personalized agronomic expert systems. This does not make the phase incomplete. It means the phase already fulfills its decision-support role within the implemented platform.

## Final Assessment

Phase 6 is complete. The system can convert diagnosis outputs into human-readable explanations, recommendations, care guidance, and alerts, persist alert records, connect those results to timeline history, and expose them through the user-facing platform. This phase completes the transition from raw backend diagnosis into practical decision support.
