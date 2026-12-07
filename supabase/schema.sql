-- Papertrail: saved documents.
-- Run this once in the Supabase dashboard: SQL Editor → New query → paste → Run.
-- Safe to run again: every statement is idempotent.

create extension if not exists "pgcrypto";

create table if not exists public.documents (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  kind       text not null check (kind in ('resume', 'letter')),
  title      text not null check (char_length(title) between 1 and 120),
  data       jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists documents_owner_updated_idx
  on public.documents (user_id, updated_at desc);

-- Row-level security is what keeps one account's CVs away from another's.
-- The browser holds a public anon key, so these policies are the real guard.
alter table public.documents enable row level security;

grant select, insert, update, delete on public.documents to authenticated;

drop policy if exists "read own documents" on public.documents;
create policy "read own documents"
  on public.documents for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "insert own documents" on public.documents;
create policy "insert own documents"
  on public.documents for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "update own documents" on public.documents;
create policy "update own documents"
  on public.documents for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "delete own documents" on public.documents;
create policy "delete own documents"
  on public.documents for delete
  to authenticated
  using (auth.uid() = user_id);
