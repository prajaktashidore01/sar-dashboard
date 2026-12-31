create table enquiries (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id),
  customer text not null, contact text not null,
  mode text not null check (mode in ('Sea','Air')),
  origin text not null, destination text not null, volume text not null,
  follow_up date not null,
  stage text not null default 'New' check (stage in ('New','Quoted','Won','Lost')),
  created_at timestamptz not null default now()
);
alter table enquiries enable row level security;
grant select, insert, update, delete on enquiries to authenticated;
create policy "own enquiries only" on enquiries for all to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());
