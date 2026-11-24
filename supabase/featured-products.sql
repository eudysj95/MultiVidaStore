-- Adds manual curation for the home page "Destacados" carousel.
-- Run this in the Supabase SQL Editor before deploying the featured-products code.

alter table public.products
  add column if not exists is_featured boolean not null default false;

create index if not exists products_is_featured_created_at_idx
  on public.products (created_at desc)
  where is_featured = true;

-- Ask PostgREST to reload its schema cache immediately.
notify pgrst, 'reload schema';
