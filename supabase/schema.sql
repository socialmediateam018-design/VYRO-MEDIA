-- VYRO MEDIA — Supabase schema (already applied to the linked project).
-- Run this in a fresh project's SQL editor to recreate the backend.

create table public.admin_allowlist (email text primary key check (email = lower(email)));
create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

create or replace function public.claim_admin() returns boolean language plpgsql security definer set search_path = public as $$
declare v_email text;
begin
  if auth.uid() is null then return false; end if;
  select lower(email) into v_email from auth.users where id = auth.uid();
  if not exists (select 1 from public.admin_allowlist where email = v_email) then return false; end if;
  insert into public.admins(user_id, email) values (auth.uid(), v_email) on conflict do nothing;
  return true;
end; $$;
revoke all on function public.claim_admin() from public, anon;
grant execute on function public.claim_admin() to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

create table public.site_content (
  key text primary key, value text not null default '', label text not null,
  grp text not null default 'General', multiline boolean not null default false,
  sort_order int not null default 0, updated_at timestamptz not null default now()
);
create table public.services (
  id uuid primary key default gen_random_uuid(), title text not null, icon text not null default 'Sparkles',
  description text not null default '', benefits text[] not null default '{}', is_active boolean not null default true,
  sort_order int not null default 0, created_at timestamptz not null default now()
);
create table public.packages (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'package' check (kind in ('package','consultation')),
  name text not null, price integer not null check (price >= 0), price_prefix text not null default '',
  period text not null default 'month', tagline text not null default '', description text not null default '',
  features text[] not null default '{}', included text[] not null default '{}',
  is_featured boolean not null default false, is_active boolean not null default true,
  cta_label text not null default 'Get Started', sort_order int not null default 0, created_at timestamptz not null default now()
);
create table public.why_points (
  id uuid primary key default gen_random_uuid(), title text not null, description text not null default '', sort_order int not null default 0
);
create table public.team_members (
  id uuid primary key default gen_random_uuid(), name text not null, designation text not null default '',
  expertise text[] not null default '{}', photo_url text, photo_position text not null default 'center top',
  is_active boolean not null default true, sort_order int not null default 0
);
create table public.gallery_items (
  id uuid primary key default gen_random_uuid(), title text not null default '', category text not null default 'Photos',
  media_type text not null default 'image' check (media_type in ('image','video')), url text not null, thumbnail_url text,
  is_active boolean not null default true, sort_order int not null default 0, created_at timestamptz not null default now()
);
create table public.portfolio_items (
  id uuid primary key default gen_random_uuid(), title text not null, client text not null default '',
  category text not null default 'Campaign', description text not null default '',
  media_type text not null default 'image' check (media_type in ('image','video')), media_url text, link_url text,
  is_active boolean not null default true, sort_order int not null default 0, created_at timestamptz not null default now()
);
create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  email text not null check (char_length(email) between 5 and 200 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  business_name text not null default '' check (char_length(business_name) <= 150),
  phone text not null check (char_length(phone) between 7 and 20),
  service text not null default '' check (char_length(service) <= 150),
  message text not null check (char_length(message) between 5 and 3000),
  status text not null default 'new' check (status in ('new','contacted','closed')),
  notes text not null default '', created_at timestamptz not null default now()
);
create index enquiries_created_idx on public.enquiries (created_at desc);
create index enquiries_email_idx on public.enquiries (lower(email), created_at desc);

create or replace function public.enquiry_rate_limit() returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.status := 'new'; new.notes := '';
  if (select count(*) from public.enquiries where lower(email) = lower(new.email) and created_at > now() - interval '10 minutes') >= 3 then
    raise exception 'Too many enquiries. Please try again in a few minutes.';
  end if;
  return new;
end; $$;
revoke execute on function public.enquiry_rate_limit() from public, anon, authenticated;
create trigger enquiries_rate_limit before insert on public.enquiries
  for each row when (not public.is_admin()) execute function public.enquiry_rate_limit();

alter table public.admin_allowlist enable row level security;
alter table public.admins enable row level security;
alter table public.site_content enable row level security;
alter table public.services enable row level security;
alter table public.packages enable row level security;
alter table public.why_points enable row level security;
alter table public.team_members enable row level security;
alter table public.gallery_items enable row level security;
alter table public.portfolio_items enable row level security;
alter table public.enquiries enable row level security;

create policy "admins read self" on public.admins for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "admin remove admins" on public.admins for delete to authenticated using (public.is_admin() and user_id <> auth.uid());
create policy "admin manage allowlist" on public.admin_allowlist for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "public read" on public.site_content for select using (true);
create policy "admin write" on public.site_content for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "public read" on public.services for select using (is_active or public.is_admin());
create policy "admin write" on public.services for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "public read" on public.packages for select using (is_active or public.is_admin());
create policy "admin write" on public.packages for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "public read" on public.why_points for select using (true);
create policy "admin write" on public.why_points for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "public read" on public.team_members for select using (is_active or public.is_admin());
create policy "admin write" on public.team_members for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "public read" on public.gallery_items for select using (is_active or public.is_admin());
create policy "admin write" on public.gallery_items for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "public read" on public.portfolio_items for select using (is_active or public.is_admin());
create policy "admin write" on public.portfolio_items for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "anyone can submit" on public.enquiries for insert to anon, authenticated with check (true);
create policy "admin read" on public.enquiries for select to authenticated using (public.is_admin());
create policy "admin update" on public.enquiries for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin delete" on public.enquiries for delete to authenticated using (public.is_admin());

insert into storage.buckets (id, name, public, file_size_limit) values ('media', 'media', true, 104857600) on conflict (id) do nothing;
create policy "media public read" on storage.objects for select using (bucket_id = 'media');
create policy "media admin insert" on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.is_admin());
create policy "media admin update" on storage.objects for update to authenticated using (bucket_id = 'media' and public.is_admin());
create policy "media admin delete" on storage.objects for delete to authenticated using (bucket_id = 'media' and public.is_admin());

-- First admin: add your email, then create an account at /admin
-- insert into public.admin_allowlist(email) values ('you@example.com');
