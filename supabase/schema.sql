-- Foodsy Postgres Schema (Supabase Auth + Postgres + Realtime)
-- Run in Supabase Dashboard -> SQL Editor

create extension if not exists "pgcrypto";

-- 1. User Profiles (linked directly to Supabase auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'student' check (role in ('student', 'vendor', 'admin')),
  name text not null default '',
  hostel text,
  mess_number text,
  mess_plan text[] not null default array['breakfast','lunch','snacks','dinner'],
  fcm_token text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Auto-create profile row on new Supabase Auth sign-up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Campus Restaurants / Shops
create table if not exists public.shops (
  id text primary key,
  owner_id uuid references public.profiles(id),
  name text not null,
  location text not null,
  timings text not null,
  tagline text,
  cuisines text not null,
  hero_image text,
  upi_id text,
  open_min int not null default 540,
  close_min int not null default 1350,
  offer_text text,
  is_featured boolean not null default false,
  is_accepting_bookings boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. Restaurant Menu Items
create table if not exists public.menu_items (
  id text primary key,
  shop_id text not null references public.shops(id) on delete cascade,
  name text not null,
  price_inr int not null check (price_inr >= 0),
  category text not null check (category in ('meals', 'snacks', 'beverages')),
  description text,
  tags text[] not null default '{}',
  sponsored_keywords text[] not null default '{}',
  is_available boolean not null default true
);

-- 4. Dine-in & Self-Pickup Bookings (No Delivery)
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  user_id uuid not null references public.profiles(id),
  shop_id text not null references public.shops(id),
  type text not null check (type in ('dine-in', 'pickup')),
  slot text not null,
  party_size int not null default 1 check (party_size between 1 and 20),
  total_inr int not null default 0 check (total_inr >= 0),
  payment_method text not null default 'counter' check (payment_method in ('counter', 'upi')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'upi_initiated', 'paid')),
  note text,
  status text not null default 'confirmed' check (status in ('confirmed', 'ready', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

-- 5. Booking Line Items
create table if not exists public.booking_items (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  menu_item_id text not null references public.menu_items(id),
  item_name text not null,
  qty int not null check (qty > 0),
  unit_price_inr int not null check (unit_price_inr >= 0)
);

-- 6. Remote Ads / Sponsor Campaigns
create table if not exists public.sponsor_campaigns (
  id uuid primary key default gen_random_uuid(),
  enabled boolean not null default true,
  badge_label text default 'Campus Partner',
  sponsor_name text not null,
  headline text not null,
  offer_text text not null,
  promo_code text,
  cta_label text not null default 'Know More',
  cta_url text not null,
  image_url text,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.shops enable row level security;
alter table public.menu_items enable row level security;
alter table public.bookings enable row level security;
alter table public.booking_items enable row level security;
alter table public.sponsor_campaigns enable row level security;

-- Public read policies for shops, menu_items, and active sponsor_campaigns
create policy "Public read shops" on public.shops for select using (true);
create policy "Public read menu_items" on public.menu_items for select using (true);
create policy "Public read sponsors" on public.sponsor_campaigns for select using (enabled = true);

-- Vendor management policies for own shops & menus
create policy "Vendors update own shops" on public.shops
  for update using (auth.uid() = owner_id);

create policy "Vendors manage own menu" on public.menu_items
  for all using (
    exists (
      select 1 from public.shops s
      where s.id = menu_items.shop_id and s.owner_id = auth.uid()
    )
  );

-- Authenticated user policies using native Supabase auth.uid()
create policy "Users manage own profile" on public.profiles
  for all using (auth.uid() = id);

create policy "Users & vendors read bookings" on public.bookings
  for select using (
    auth.uid() = user_id
    or exists (
      select 1 from public.shops s
      where s.id = bookings.shop_id and s.owner_id = auth.uid()
    )
  );

create policy "Users create own bookings" on public.bookings
  for insert with check (auth.uid() = user_id);

create policy "Users & vendors update bookings" on public.bookings
  for update using (
    auth.uid() = user_id
    or exists (
      select 1 from public.shops s
      where s.id = bookings.shop_id and s.owner_id = auth.uid()
    )
  );

create policy "Read own booking items" on public.booking_items
  for select using (
    exists (
      select 1 from public.bookings b
      where b.id = booking_items.booking_id
        and (
          b.user_id = auth.uid()
          or exists (
            select 1 from public.shops s
            where s.id = b.shop_id and s.owner_id = auth.uid()
          )
        )
    )
  );

create policy "Insert own booking items" on public.booking_items
  for insert with check (
    exists (
      select 1 from public.bookings b
      where b.id = booking_items.booking_id and b.user_id = auth.uid()
    )
  );

-- Enable Realtime on bookings so vendors & students see live updates
alter publication supabase_realtime add table public.bookings;
