create table if not exists fused_diagnoses (
  id uuid primary key default gen_random_uuid(),
  plant_id uuid references plants(id) on delete cascade,
  sensor_diagnosis_id uuid references sensor_diagnoses(id) on delete set null,
  image_diagnosis_id uuid references image_diagnoses(id) on delete set null,
  health_score integer not null,
  severity text not null,
  likely_cause text,
  final_summary text not null,
  confidence numeric(5, 2) not null,
  next_action text,
  created_at timestamptz not null default now()
);

create index if not exists idx_fused_diagnoses_plant_id on fused_diagnoses(plant_id);
create index if not exists idx_fused_diagnoses_sensor_diagnosis_id on fused_diagnoses(sensor_diagnosis_id);
create index if not exists idx_fused_diagnoses_image_diagnosis_id on fused_diagnoses(image_diagnosis_id);
create index if not exists idx_fused_diagnoses_created_at on fused_diagnoses(created_at desc);
