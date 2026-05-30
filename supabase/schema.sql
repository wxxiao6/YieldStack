create extension if not exists "pgcrypto";

do $$
begin
  if not exists (
    select 1 from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public' and t.typname = 'asset_type'
  ) then
    create type public.asset_type as enum ('fund', 'deposit', 'gold');
  end if;

  if not exists (
    select 1 from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public' and t.typname = 'asset_status'
  ) then
    create type public.asset_status as enum ('active', 'closed');
  end if;

  if not exists (
    select 1 from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public' and t.typname = 'platform_type'
  ) then
    create type public.platform_type as enum ('fund_platform', 'bank', 'gold_platform', 'other');
  end if;

  if not exists (
    select 1 from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public' and t.typname = 'deposit_type'
  ) then
    create type public.deposit_type as enum ('demand', 'fixed', 'large_cd');
  end if;

  if not exists (
    select 1 from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public' and t.typname = 'interest_mode'
  ) then
    create type public.interest_mode as enum ('simple', 'compound');
  end if;

  if not exists (
    select 1 from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public' and t.typname = 'gold_type'
  ) then
    create type public.gold_type as enum ('accumulated', 'physical', 'paper', 'other');
  end if;

  if not exists (
    select 1 from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public' and t.typname = 'qdii_quota_status'
  ) then
    create type public.qdii_quota_status as enum ('available', 'limited', 'suspended', 'unknown');
  end if;
end $$;

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  nickname text not null,
  avatar_url text,
  created_at timestamptz not null default now(),
  last_login_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (user_id, nickname, last_login_at)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nickname', split_part(new.email, '@', 1), '用户'),
    now()
  )
  on conflict (user_id) do nothing;

  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create table if not exists public.platforms (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  type platform_type not null default 'other',
  created_at timestamptz not null default now(),
  unique (user_id, name)
);

create table if not exists public.assets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type asset_type not null,
  name text not null,
  platform_id uuid references public.platforms(id) on delete set null,
  status asset_status not null default 'active',
  note text,
  asset_info_updated_at timestamptz not null default now(),
  price_info_updated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.fund_assets (
  asset_id uuid primary key references public.assets(id) on delete cascade,
  fund_code text check (fund_code is null or fund_code ~ '^[0-9]{6}$'),
  shares numeric(18, 4) not null check (shares >= 0),
  cost_amount numeric(18, 2) not null check (cost_amount >= 0),
  current_nav numeric(18, 6) not null check (current_nav >= 0),
  nav_date date not null
);

create table if not exists public.deposit_assets (
  asset_id uuid primary key references public.assets(id) on delete cascade,
  deposit_type deposit_type not null,
  principal numeric(18, 2) not null check (principal >= 0),
  annual_rate numeric(8, 4) not null check (annual_rate >= 0),
  start_date date not null,
  end_date date not null,
  interest_mode interest_mode not null default 'simple',
  auto_rollover boolean not null default false,
  check (end_date >= start_date)
);

create table if not exists public.gold_assets (
  asset_id uuid primary key references public.assets(id) on delete cascade,
  gold_type gold_type not null,
  grams numeric(18, 4) not null check (grams >= 0),
  buy_price numeric(18, 2) not null check (buy_price >= 0),
  current_gold_price numeric(18, 2) not null check (current_gold_price >= 0),
  price_date date not null
);

create table if not exists public.asset_price_updates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  asset_id uuid not null references public.assets(id) on delete cascade,
  asset_type asset_type not null,
  price_value numeric(18, 6) not null check (price_value >= 0),
  price_date date not null,
  source text not null default 'manual',
  created_at timestamptz not null default now()
);

create table if not exists public.qdii_quota_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  fund_code text not null check (fund_code ~ '^[0-9]{6}$'),
  platform_name text not null,
  quota_date date not null,
  quota_amount numeric(18, 2) check (quota_amount is null or quota_amount >= 0),
  quota_status qdii_quota_status not null default 'unknown',
  source text not null default 'manual',
  created_at timestamptz not null default now(),
  unique (user_id, fund_code, platform_name, quota_date)
);

create table if not exists public.asset_snapshots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  asset_id uuid not null references public.assets(id) on delete cascade,
  snapshot_date date not null,
  current_value numeric(18, 2) not null,
  profit numeric(18, 2) not null,
  created_at timestamptz not null default now(),
  unique (asset_id, snapshot_date)
);

create index if not exists idx_platforms_user_id on public.platforms(user_id);
create index if not exists idx_assets_user_status on public.assets(user_id, status);
create index if not exists idx_assets_user_type on public.assets(user_id, type);
create index if not exists idx_assets_platform_id on public.assets(platform_id);
create index if not exists idx_assets_price_updated_at on public.assets(user_id, price_info_updated_at desc) where type in ('fund', 'gold');
create index if not exists idx_price_updates_user_id on public.asset_price_updates(user_id);
create index if not exists idx_price_updates_asset_created on public.asset_price_updates(asset_id, created_at desc);
create index if not exists idx_qdii_quota_user_date on public.qdii_quota_records(user_id, quota_date desc);
create index if not exists idx_qdii_quota_fund_platform on public.qdii_quota_records(user_id, fund_code, platform_name);
create index if not exists idx_snapshots_user_date on public.asset_snapshots(user_id, snapshot_date desc);

alter table public.profiles enable row level security;
alter table public.platforms enable row level security;
alter table public.assets enable row level security;
alter table public.fund_assets enable row level security;
alter table public.deposit_assets enable row level security;
alter table public.gold_assets enable row level security;
alter table public.asset_price_updates enable row level security;
alter table public.qdii_quota_records enable row level security;
alter table public.asset_snapshots enable row level security;

drop policy if exists "profiles are owned by users" on public.profiles;
create policy "profiles are owned by users" on public.profiles
  for all using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "platforms are owned by users" on public.platforms;
create policy "platforms are owned by users" on public.platforms
  for all using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "assets are owned by users" on public.assets;
create policy "assets are owned by users" on public.assets
  for all using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "fund details follow asset owner" on public.fund_assets;
create policy "fund details follow asset owner" on public.fund_assets
  for all using (
    exists (
      select 1 from public.assets
      where assets.id = fund_assets.asset_id and assets.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.assets
      where assets.id = fund_assets.asset_id and assets.user_id = (select auth.uid())
    )
  );

drop policy if exists "deposit details follow asset owner" on public.deposit_assets;
create policy "deposit details follow asset owner" on public.deposit_assets
  for all using (
    exists (
      select 1 from public.assets
      where assets.id = deposit_assets.asset_id and assets.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.assets
      where assets.id = deposit_assets.asset_id and assets.user_id = (select auth.uid())
    )
  );

drop policy if exists "gold details follow asset owner" on public.gold_assets;
create policy "gold details follow asset owner" on public.gold_assets
  for all using (
    exists (
      select 1 from public.assets
      where assets.id = gold_assets.asset_id and assets.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.assets
      where assets.id = gold_assets.asset_id and assets.user_id = (select auth.uid())
    )
  );

drop policy if exists "price updates are owned by users" on public.asset_price_updates;
create policy "price updates are owned by users" on public.asset_price_updates
  for all using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "qdii quota records are owned by users" on public.qdii_quota_records;
create policy "qdii quota records are owned by users" on public.qdii_quota_records
  for all using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "snapshots are owned by users" on public.asset_snapshots;
create policy "snapshots are owned by users" on public.asset_snapshots
  for all using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
