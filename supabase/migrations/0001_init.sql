-- Shah Properties — initial schema
-- Already applied to the live project. Kept so the schema is version
-- controlled and a fresh project can be rebuilt from it in one paste.

-- ---------------------------------------------------------------
-- PROPERTIES
-- ---------------------------------------------------------------
create table if not exists public.properties (
  id                 text primary key,
  title              text        not null,
  description        text        not null default '',
  price              bigint      not null default 0,
  price_per_sq_yard  bigint      not null default 0,
  location           text        not null default '',
  area_value         numeric     not null default 0,
  area_unit          text        not null default 'Sq. Yards',
  type               text        not null default 'residential',
  category           text        not null default 'plot',
  features           text[]      not null default '{}',
  amenities          text[]      not null default '{}',
  nearby_facilities  jsonb       not null default '[]'::jsonb,
  images             text[]      not null default '{}',
  video_url          text,
  agent_name         text        not null default 'Roshan Singh Shah',
  agent_phone        text        not null default '+91-8383815279',
  agent_email        text        not null default 'shahproperties03@gmail.com',
  agent_facebook     text,
  posted_date        date        not null default current_date,
  status             text        not null default 'available',
  sort_order         integer     not null default 0,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create index if not exists properties_status_idx   on public.properties (status);
create index if not exists properties_location_idx on public.properties (location);
create index if not exists properties_category_idx on public.properties (category);

-- keep updated_at honest
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists properties_touch_updated_at on public.properties;
create trigger properties_touch_updated_at
  before update on public.properties
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------
-- LEADS  (contact form + future WhatsApp/portal leads land here)
-- ---------------------------------------------------------------
create table if not exists public.leads (
  id            uuid primary key default gen_random_uuid(),
  name          text        not null,
  phone         text        not null default '',
  email         text        not null default '',
  message       text        not null default '',
  property_id   text references public.properties (id) on delete set null,
  source        text        not null default 'website',
  status        text        not null default 'new',
  notes         text        not null default '',
  created_at    timestamptz not null default now()
);

create index if not exists leads_status_idx      on public.leads (status);
create index if not exists leads_created_at_idx  on public.leads (created_at desc);
-- Covers the foreign key, so deleting a property does not scan every lead.
create index if not exists leads_property_id_idx on public.leads (property_id);

-- ---------------------------------------------------------------
-- ROW LEVEL SECURITY
-- Public (anon key) may READ properties only. Everything else needs a
-- signed-in user, so the admin panel works and nothing else can write.
-- ---------------------------------------------------------------
alter table public.properties enable row level security;
alter table public.leads      enable row level security;

drop policy if exists "properties are publicly readable" on public.properties;
create policy "properties are publicly readable"
  on public.properties for select
  using (true);

-- Split per action rather than FOR ALL: a FOR ALL policy also covers SELECT,
-- which would overlap the public read policy and run both on every read.
drop policy if exists "authenticated users manage properties" on public.properties;

drop policy if exists "authenticated users insert properties" on public.properties;
create policy "authenticated users insert properties"
  on public.properties for insert
  to authenticated
  with check (true);

drop policy if exists "authenticated users update properties" on public.properties;
create policy "authenticated users update properties"
  on public.properties for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "authenticated users delete properties" on public.properties;
create policy "authenticated users delete properties"
  on public.properties for delete
  to authenticated
  using (true);

-- Leads: the website may INSERT an enquiry with the anon key, but cannot
-- read anything back. Only a signed-in admin can read or change them, so
-- no service-role key is needed anywhere in the app.
drop policy if exists "anyone may submit an enquiry" on public.leads;
create policy "anyone may submit an enquiry"
  on public.leads for insert
  to anon, authenticated
  with check (true);

drop policy if exists "authenticated users read leads" on public.leads;
create policy "authenticated users read leads"
  on public.leads for select
  to authenticated
  using (true);

drop policy if exists "authenticated users update leads" on public.leads;
create policy "authenticated users update leads"
  on public.leads for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "authenticated users delete leads" on public.leads;
create policy "authenticated users delete leads"
  on public.leads for delete
  to authenticated
  using (true);

-- ---------------------------------------------------------------
-- STORAGE BUCKET for property photos
-- ---------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('property-images', 'property-images', true)
on conflict (id) do nothing;

drop policy if exists "property images are publicly readable" on storage.objects;
create policy "property images are publicly readable"
  on storage.objects for select
  using (bucket_id = 'property-images');

drop policy if exists "authenticated users upload property images" on storage.objects;
create policy "authenticated users upload property images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'property-images');

drop policy if exists "authenticated users delete property images" on storage.objects;
create policy "authenticated users delete property images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'property-images');
