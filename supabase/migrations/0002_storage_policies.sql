-- ============================================================================
-- SoilSense AI — Private Storage Bucket & Policies for User Photos
-- ============================================================================
-- Creates a PRIVATE bucket ("plant-photos") so user-uploaded leaf/soil photos
-- are never publicly exposed by default. Path convention: {user_id}/{filename}
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'plant-photos',
  'plant-photos',
  false,
  5242880, -- 5 MB max
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

create policy "plant_photos_select_own"
  on storage.objects for select
  using (
    bucket_id = 'plant-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "plant_photos_insert_own"
  on storage.objects for insert
  with check (
    bucket_id = 'plant-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "plant_photos_delete_own"
  on storage.objects for delete
  using (
    bucket_id = 'plant-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
