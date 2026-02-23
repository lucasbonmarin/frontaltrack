-- FrontalTrack — Initial Schema
-- Tracking telework days for French cross-border workers in Switzerland
-- AFC compliance: CDI Franco-Suisse amendment, effective January 1, 2026

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- ============================================================
-- COMPANIES (Swiss employers)
-- ============================================================
create table if not exists companies (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  siret        text,
  afc_number   text,           -- Numéro AFC Genève (impôt à la source)
  canton       text not null default 'GE',  -- Canton suisse
  owner_id     uuid references auth.users(id) on delete cascade,
  created_at   timestamptz not null default now()
);

-- ============================================================
-- EMPLOYEES (frontaliers domiciliés en France)
-- ============================================================
create table if not exists employees (
  id                uuid primary key default gen_random_uuid(),
  company_id        uuid not null references companies(id) on delete cascade,
  user_id           uuid references auth.users(id) on delete set null,
  first_name        text not null,
  last_name         text not null,
  email             text not null,
  start_date        date not null,  -- Date début d'activité dans l'entreprise
  end_date          date,           -- Date fin (si départ)
  total_annual_days integer not null default 220,  -- Jours ouvrés contractuels
  created_at        timestamptz not null default now(),
  unique(company_id, email)
);

-- ============================================================
-- CHECKINS (pointage journalier)
-- ============================================================
create type if not exists checkin_location as enum (
  'teletravail',        -- Télétravail depuis France
  'bureau',             -- Présent en Suisse (bureau, déplacement Suisse)
  'mission_hors_suisse', -- Mission temporaire hors Suisse (max 10/an dans seuil)
  'conge',              -- Congé (non compté dans les jours ouvrés)
  'maladie'             -- Maladie (non compté)
);

create table if not exists checkins (
  id           uuid primary key default gen_random_uuid(),
  employee_id  uuid not null references employees(id) on delete cascade,
  date         date not null,
  location     checkin_location not null,
  notes        text,
  created_at   timestamptz not null default now(),
  unique(employee_id, date)  -- un seul pointage par jour et par employé
);

-- ============================================================
-- COMPANY INVITES (inviter des employés)
-- ============================================================
create table if not exists company_invites (
  id           uuid primary key default gen_random_uuid(),
  company_id   uuid not null references companies(id) on delete cascade,
  email        text not null,
  token        text not null unique default encode(gen_random_bytes(32), 'hex'),
  expires_at   timestamptz not null default now() + interval '7 days',
  accepted_at  timestamptz,
  created_at   timestamptz not null default now()
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table companies enable row level security;
alter table employees enable row level security;
alter table checkins enable row level security;
alter table company_invites enable row level security;

-- Companies: owners can manage, employees can read their company
create policy "Owners manage their company"
  on companies for all
  using (owner_id = auth.uid());

-- Employees: HR can manage all in their company, employees can view their own
create policy "Company owners manage employees"
  on employees for all
  using (
    company_id in (
      select id from companies where owner_id = auth.uid()
    )
  );

create policy "Employees view their own record"
  on employees for select
  using (user_id = auth.uid());

-- Checkins: HR can view all in their company, employees manage their own
create policy "Company owners manage all checkins"
  on checkins for all
  using (
    employee_id in (
      select e.id from employees e
      join companies c on c.id = e.company_id
      where c.owner_id = auth.uid()
    )
  );

create policy "Employees manage their own checkins"
  on checkins for all
  using (
    employee_id in (
      select id from employees where user_id = auth.uid()
    )
  );

-- Invites: company owners manage
create policy "Company owners manage invites"
  on company_invites for all
  using (
    company_id in (
      select id from companies where owner_id = auth.uid()
    )
  );

-- ============================================================
-- INDEXES (performance)
-- ============================================================
create index if not exists idx_employees_company_id on employees(company_id);
create index if not exists idx_checkins_employee_id on checkins(employee_id);
create index if not exists idx_checkins_date on checkins(date);
create index if not exists idx_checkins_employee_date on checkins(employee_id, date);
create index if not exists idx_checkins_year on checkins(extract(year from date));

-- ============================================================
-- HELPFUL VIEWS
-- ============================================================

-- View: Annual telework summary per employee
create or replace view employee_annual_summary as
select
  e.id as employee_id,
  e.company_id,
  e.first_name,
  e.last_name,
  e.email,
  e.total_annual_days,
  extract(year from c.date)::int as year,
  count(case when c.location = 'teletravail' then 1 end) as telework_days,
  count(case when c.location = 'mission_hors_suisse' then 1 end) as mission_days,
  count(case when c.location = 'bureau' then 1 end) as office_days,
  count(case when c.location = 'conge' then 1 end) as leave_days,
  count(case when c.location = 'maladie' then 1 end) as sick_days,
  -- AFC rate: (telework + min(missions, 10)) / total_annual_days
  round(
    (count(case when c.location = 'teletravail' then 1 end) +
     least(count(case when c.location = 'mission_hors_suisse' then 1 end), 10))::numeric
    / e.total_annual_days::numeric * 100,
    2
  ) as afc_rate_percent
from employees e
left join checkins c on c.employee_id = e.id
group by e.id, e.company_id, e.first_name, e.last_name, e.email, e.total_annual_days, extract(year from c.date);
