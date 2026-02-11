-- Enable UUID extension if not already enabled
create extension if not exists "uuid-ossp";

-- 1. ADMITS TABLE (Create first for dependency in policies)
-- This table stores the UID of users invited to be admins.
create table if not exists public.admins (
  user_id uuid references auth.users(id) on delete cascade primary key,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;

-- Helper function to check admin status
create or replace function public.is_admin()
returns boolean
language sql
security definer
as $$
  select exists (
    select 1 from public.admins
    where user_id = auth.uid()
  );
$$;

-- Admins Policies
-- Only allow users to see if they are an admin
create policy "Admins can view admins" 
  on public.admins 
  for select 
  to authenticated 
  using (auth.uid() = user_id); 

-- 2. CATEGORIES TABLE
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

alter table public.categories enable row level security;

-- Categories Policies
create policy "Public and Admins can view categories" 
  on public.categories 
  for select 
  to public 
  using (true);

create policy "Admins can insert categories" 
  on public.categories 
  for insert 
  to authenticated 
  with check (public.is_admin());

create policy "Admins can update categories" 
  on public.categories 
  for update 
  to authenticated 
  using (public.is_admin());

create policy "Admins can delete categories" 
  on public.categories 
  for delete 
  to authenticated 
  using (public.is_admin());

-- 3. PRODUCTS TABLE
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text,
  price_cents int not null default 0,
  currency text not null default 'EUR',
  category_id uuid references public.categories(id) on delete set null,
  is_unique boolean not null default false,
  status text not null default 'available' check (status in ('available', 'cleared', 'collected')),
  stock_quantity int,
  is_active boolean not null default true,
  sort_order int not null default 0,
  cover_image_url text,
  image_urls jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;

-- Products Policies
create policy "Public can view active products" 
  on public.products 
  for select 
  to public 
  using (is_active = true);

-- Admins need to see ALL products (active and inactive)
create policy "Admins can view all products" 
  on public.products 
  for select 
  to authenticated 
  using (public.is_admin());

create policy "Admins can insert products" 
  on public.products 
  for insert 
  to authenticated 
  with check (public.is_admin());

create policy "Admins can update products" 
  on public.products 
  for update 
  to authenticated 
  using (public.is_admin());

create policy "Admins can delete products" 
  on public.products 
  for delete 
  to authenticated 
  using (public.is_admin());

-- 4. GALLERIES TABLE
create table if not exists public.galleries (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  is_active boolean not null default true,
  sort_order int not null default 0,
  cover_image_url text,
  image_urls jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.galleries enable row level security;

-- Galleries Policies
create policy "Public can view active galleries" 
  on public.galleries 
  for select 
  to public 
  using (is_active = true);

create policy "Admins can view all galleries" 
  on public.galleries 
  for select 
  to authenticated 
  using (public.is_admin());

create policy "Admins can insert galleries" 
  on public.galleries 
  for insert 
  to authenticated 
  with check (public.is_admin());

create policy "Admins can update galleries" 
  on public.galleries 
  for update 
  to authenticated 
  using (public.is_admin());

create policy "Admins can delete galleries" 
  on public.galleries 
  for delete 
  to authenticated 
  using (public.is_admin());

-- 5. STORAGE POLICIES
-- NOTE: Please create buckets 'products' and 'galleries' in the Supabase UI first.

-- Products Bucket Policies
-- Public Read
create policy "Public Access Products"
on storage.objects for select
to public
using ( bucket_id = 'products' );

-- Admin Write/Update/Delete
create policy "Admins Upload Products"
on storage.objects for insert
to authenticated
with check ( bucket_id = 'products' and public.is_admin() );

create policy "Admins Update Products"
on storage.objects for update
to authenticated
using ( bucket_id = 'products' and public.is_admin() );

create policy "Admins Delete Products"
on storage.objects for delete
to authenticated
using ( bucket_id = 'products' and public.is_admin() );

-- Galleries Bucket Policies
-- Public Read
create policy "Public Access Galleries"
on storage.objects for select
to public
using ( bucket_id = 'galleries' );

-- Admin Write/Update/Delete
create policy "Admins Upload Galleries"
on storage.objects for insert
to authenticated
with check ( bucket_id = 'galleries' and public.is_admin() );

create policy "Admins Update Galleries"
on storage.objects for update
to authenticated
using ( bucket_id = 'galleries' and public.is_admin() );

create policy "Admins Delete Galleries"
on storage.objects for delete
to authenticated
using ( bucket_id = 'galleries' and public.is_admin() );
