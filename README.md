# FYP Plant Health Platform

Initial project structure for a plant health diagnosis system.

## Stack

- `apps/web`: React + Vite frontend
- `apps/api`: Node.js + Express backend
- `apps/mobile`: reserved for Flutter client later

## Why this structure

The backend should be shared by both the React web app and the future Flutter mobile app.
That avoids rebuilding business logic twice.

## First run

Use `npm.cmd` on this machine because PowerShell blocks `npm.ps1`.

```powershell
npm.cmd install
npm.cmd run dev:api
npm.cmd run dev:web
```

## Suggested build order

1. Build the web UI and API first.
2. Stabilize authentication, plant records, sensor ingestion, and diagnosis flow.
3. Add the Flutter app once the API contract is stable.

