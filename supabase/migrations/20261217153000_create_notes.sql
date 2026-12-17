-- 示例表：演示 页面 -> Edge Function -> Postgres 的读写链路
create table if not exists public.notes (
  id bigint generated always as identity primary key,
  content text not null check (char_length(content) between 1 and 500),
  created_at timestamptz not null default now()
);

alter table public.notes enable row level security;

grant select, insert on public.notes to anon, authenticated;

create policy "notes_read" on public.notes
  for select to anon, authenticated
  using (true);

create policy "notes_insert" on public.notes
  for insert to anon, authenticated
  with check (char_length(content) between 1 and 500);
