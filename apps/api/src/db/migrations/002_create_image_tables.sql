create table if not exists plant_images (
  id uuid primary key default gen_random_uuid(),
  plant_id uuid references plants(id) on delete cascade,
  zone_id uuid references zones(id) on delete set null,
  storage_path text not null,
  source_type text not null default 'manual_upload',
  original_filename text,
  mime_type text,
  uploaded_at timestamptz not null default now()
);

create table if not exists image_diagnoses (
  id uuid primary key default gen_random_uuid(),
  plant_image_id uuid references plant_images(id) on delete cascade,
  issue_label text not null,
  confidence numeric(5, 2) not null,
  visual_notes text,
  recommendation text,
  hsv_yellowing_score numeric(5, 2),
  created_at timestamptz not null default now()
);

create index if not exists idx_plant_images_plant_id on plant_images(plant_id);
create index if not exists idx_plant_images_zone_id on plant_images(zone_id);
create index if not exists idx_plant_images_uploaded_at on plant_images(uploaded_at desc);
create index if not exists idx_image_diagnoses_plant_image_id on image_diagnoses(plant_image_id);
create index if not exists idx_image_diagnoses_created_at on image_diagnoses(created_at desc);
