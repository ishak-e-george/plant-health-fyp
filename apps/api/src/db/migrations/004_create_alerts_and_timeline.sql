create table if not exists alerts (
  id uuid primary key default gen_random_uuid(),
  plant_id uuid references plants(id) on delete cascade,
  alert_type text not null,
  severity text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists plant_timeline_events (
  id uuid primary key default gen_random_uuid(),
  plant_id uuid references plants(id) on delete cascade,
  event_type text not null,
  event_payload_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_alerts_plant_id on alerts(plant_id);
create index if not exists idx_alerts_is_read on alerts(is_read);
create index if not exists idx_alerts_created_at on alerts(created_at desc);
create index if not exists idx_plant_timeline_events_plant_id on plant_timeline_events(plant_id);
create index if not exists idx_plant_timeline_events_created_at on plant_timeline_events(created_at desc);
