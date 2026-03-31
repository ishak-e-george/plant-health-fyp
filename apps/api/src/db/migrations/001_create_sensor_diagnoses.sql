create table if not exists sensor_diagnoses (
  id uuid primary key default gen_random_uuid(),
  plant_id uuid references plants(id) on delete cascade,
  reading_id uuid references sensor_readings(id) on delete cascade,
  diagnosis_label text not null,
  severity text not null,
  evidence_json jsonb not null default '[]'::jsonb,
  recommendation text not null,
  confidence numeric(5, 2) not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_sensor_diagnoses_plant_id on sensor_diagnoses(plant_id);
create index if not exists idx_sensor_diagnoses_reading_id on sensor_diagnoses(reading_id);
create index if not exists idx_sensor_diagnoses_created_at on sensor_diagnoses(created_at desc);
