create extension if not exists "pgcrypto";

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  full_name text,
  created_at timestamptz not null default now()
);

create table if not exists zones (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete set null,
  name text not null,
  location_label text,
  position_x numeric(10, 2) not null default 0,
  position_y numeric(10, 2) not null default 0,
  position_z numeric(10, 2) not null default 0,
  width numeric(10, 2) not null default 1,
  depth numeric(10, 2) not null default 1,
  color text,
  created_at timestamptz not null default now()
);

create table if not exists plants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete set null,
  zone_id uuid references zones(id) on delete set null,
  plant_name text not null,
  species text,
  variety text,
  location text,
  planted_at date,
  target_ranges_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete set null,
  zone_id uuid references zones(id) on delete set null,
  plant_id uuid references plants(id) on delete set null,
  device_name text not null,
  esp_identifier text unique not null,
  device_type text not null,
  created_at timestamptz not null default now()
);

create table if not exists sensor_readings (
  id uuid primary key default gen_random_uuid(),
  plant_id uuid references plants(id) on delete set null,
  zone_id uuid references zones(id) on delete set null,
  device_id uuid references devices(id) on delete set null,
  moisture numeric(10, 2),
  temperature numeric(10, 2),
  humidity numeric(10, 2),
  ph numeric(10, 2),
  ec numeric(10, 2),
  nitrogen numeric(10, 2),
  phosphorus numeric(10, 2),
  potassium numeric(10, 2),
  reading_time timestamptz not null,
  created_at timestamptz not null default now()
);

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

create index if not exists idx_zones_user_id on zones(user_id);
create index if not exists idx_plants_user_id on plants(user_id);
create index if not exists idx_plants_zone_id on plants(zone_id);
create index if not exists idx_devices_zone_id on devices(zone_id);
create index if not exists idx_devices_plant_id on devices(plant_id);
create index if not exists idx_devices_esp_identifier on devices(esp_identifier);
create index if not exists idx_sensor_readings_plant_id on sensor_readings(plant_id);
create index if not exists idx_sensor_readings_zone_id on sensor_readings(zone_id);
create index if not exists idx_sensor_readings_device_id on sensor_readings(device_id);
create index if not exists idx_sensor_readings_reading_time on sensor_readings(reading_time desc);
create index if not exists idx_plant_images_plant_id on plant_images(plant_id);
create index if not exists idx_plant_images_zone_id on plant_images(zone_id);
create index if not exists idx_plant_images_uploaded_at on plant_images(uploaded_at desc);
create index if not exists idx_image_diagnoses_plant_image_id on image_diagnoses(plant_image_id);
create index if not exists idx_image_diagnoses_created_at on image_diagnoses(created_at desc);
create index if not exists idx_fused_diagnoses_plant_id on fused_diagnoses(plant_id);
create index if not exists idx_fused_diagnoses_sensor_diagnosis_id on fused_diagnoses(sensor_diagnosis_id);
create index if not exists idx_fused_diagnoses_image_diagnosis_id on fused_diagnoses(image_diagnosis_id);
create index if not exists idx_fused_diagnoses_created_at on fused_diagnoses(created_at desc);
create index if not exists idx_alerts_plant_id on alerts(plant_id);
create index if not exists idx_alerts_is_read on alerts(is_read);
create index if not exists idx_alerts_created_at on alerts(created_at desc);
create index if not exists idx_plant_timeline_events_plant_id on plant_timeline_events(plant_id);
create index if not exists idx_plant_timeline_events_created_at on plant_timeline_events(created_at desc);
