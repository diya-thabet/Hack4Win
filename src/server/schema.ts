// Safe to run at every start.
export const SCHEMA = `
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text not null,
  role text not null check (role in ('doctor', 'patient')),
  password_hash text,
  sandbox boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists sessions (
  token_hash text primary key,
  user_id uuid not null references users(id) on delete cascade,
  expires_at timestamptz not null
);
create index if not exists sessions_user on sessions(user_id);
create table if not exists attempts (
  key text not null,
  at timestamptz not null default now()
);
create index if not exists attempts_key on attempts(key, at);
create table if not exists patients (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid not null references users(id) on delete cascade,
  user_id uuid unique references users(id) on delete set null,
  name text not null,
  age int not null check (age between 0 and 120),
  city text not null default '',
  context text not null default '',
  history text not null default '',
  scenario jsonb not null,
  clock_base int not null default 0,
  clock_started bigint,
  invite_hash text unique,
  created_at timestamptz not null default now()
);
create index if not exists patients_doctor on patients(doctor_id);
create table if not exists messages (
  id bigserial primary key,
  patient_id uuid not null references patients(id) on delete cascade,
  sender text not null check (sender in ('doctor', 'patient')),
  text text not null check (length(text) between 1 and 500),
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index if not exists messages_patient on messages(patient_id, id);
alter table patients add column if not exists ai_reads boolean not null default true;
alter table messages add column if not exists signal text;
alter table messages add column if not exists hour int;
alter table messages add column if not exists danger boolean not null default false;
alter table messages add column if not exists handled_at timestamptz;
create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references patients(id) on delete cascade,
  lang text not null,
  hour int not null,
  body text not null,
  source text not null check (source in ('live', 'saved')),
  removed int not null default 0,
  created_at timestamptz not null default now(),
  validated_at timestamptz
);
alter table reports add column if not exists validated_at timestamptz;
create table if not exists decisions (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references patients(id) on delete cascade,
  hour int not null,
  text text not null,
  facts jsonb not null,
  past boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists boxes (
  code_hash text primary key,
  doctor_id uuid not null references users(id) on delete cascade,
  seen_at timestamptz
);
create index if not exists boxes_doctor on boxes(doctor_id);
alter table patients add column if not exists alarm boolean not null default false;
alter table patients add column if not exists alarm_level int not null default 0;
alter table patients add column if not exists alarm_said bigint not null default 0;
alter table patients add column if not exists alarm_at timestamptz;
create index if not exists decisions_patient on decisions(patient_id, created_at);
create index if not exists reports_patient on reports(patient_id, created_at);
`;
