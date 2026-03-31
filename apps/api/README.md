# API Setup

## PostgreSQL

Create a PostgreSQL database and make sure your environment points to it through `DATABASE_URL`.

Example:

```powershell
set DATABASE_URL=postgresql://postgres:postgres@localhost:5432/smart_doctor
```

Or place the value in a local `.env` file at the repository root.

## Initialize schema

Run:

```powershell
npm.cmd --workspace apps/api run db:init
```

This creates the first core tables:

- `users`
- `zones`
- `plants`
- `devices`
- `sensor_readings`

## Run migrations

Run:

```powershell
npm.cmd --workspace apps/api run db:migrate
```

This applies later schema additions such as:

- `sensor_diagnoses`

## Seed starter data

Run:

```powershell
npm.cmd --workspace apps/api run db:seed
```

This inserts starter:

- zones
- plants
- devices
