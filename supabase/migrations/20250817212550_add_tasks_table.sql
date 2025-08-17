-- Tasks table for DB-backed persistence (optional future use)
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  status text not null check (status in ('todo','in_progress','review','done')),
  priority text not null check (priority in ('low','medium','high')),
  assignee text,
  due_date date,
  project_id text,
  client_id text,
  tags jsonb default '[]'::jsonb,
  "order" integer not null default 0,
  created_at date not null default (now() at time zone 'utc')::date,
  updated_at date not null default (now() at time zone 'utc')::date
);

-- Helpful index for column ordering and status filtering
create index if not exists tasks_status_order_idx on public.tasks (status, "order", created_at desc);
