-- vsnp-kit schema. Fakes only. RLS on; anon may insert submissions, nothing else.
create table if not exists listings (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  kinds text[] not null default '{}',
  city text not null,
  area text,
  address text,
  lat double precision,
  lng double precision,
  precision text not null default 'area' check (precision in ('exact', 'area')),
  phones text[] not null default '{}',
  website text,
  hours jsonb, -- null means unknown, never closed
  hours_raw text,
  species text[] not null default '{}', -- empty means not listed
  tags text[] not null default '{}',
  public_note text,
  verified_at timestamptz,
  consent boolean not null default false,
  published boolean not null default false,
  private_comment text -- private, never exported
);

create table if not exists submissions (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('new', 'correction', 'report')),
  listing_id uuid references listings(id),
  body text not null check (length(body) <= 2000),
  contact text check (char_length(contact) <= 200),
  created_at timestamptz not null default now(),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected'))
);

create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid references listings(id),
  body text not null check (length(body) <= 2000),
  created_at timestamptz not null default now()
);

alter table listings enable row level security;
alter table submissions enable row level security;
alter table reports enable row level security;

revoke all on all tables in schema public from anon;
grant insert on submissions to anon;

create policy anon_insert_submissions on submissions
  for insert to anon
  with check (status = 'pending');
