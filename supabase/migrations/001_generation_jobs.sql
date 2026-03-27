-- Generation jobs table
-- Tracks AI transformation generation requests via Gemini 2.0 Flash
create table if not exists generation_jobs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- Input
  photo_path text not null,           -- Supabase Storage path
  gender text not null,
  goal text not null,
  timeline text not null,

  -- Processing
  status text not null default 'pending'
    check (status in ('pending', 'processing', 'completed', 'failed')),

  -- Output
  result_url text,                    -- Signed URL of the generated transformation image
  error text
);

-- Index for polling by status
create index if not exists idx_generation_jobs_status
  on generation_jobs (status)
  where status in ('pending', 'processing');

-- Auto-update updated_at
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger generation_jobs_updated_at
  before update on generation_jobs
  for each row
  execute function update_updated_at();
