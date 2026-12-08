CREATE VIEW public.public_store_directory WITH (security_barrier = true) AS
SELECT id, category_id, name, slug, tagline, description, address, neighborhood, phone, whatsapp, hours, is_vip, created_at, cover_path FROM public.stores;
REVOKE ALL ON public.public_store_directory FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.public_store_directory TO anon, authenticated;
GRANT ALL ON public.public_store_directory TO service_role;
COMMENT ON VIEW public.public_store_directory IS 'Intentional public commercial directory projection. Business contact numbers are public; merchant account identifiers are excluded. Read-only for visitors.';
DROP POLICY "Public read stores" ON public.stores;
CREATE POLICY "Owners read own stores" ON public.stores FOR SELECT TO authenticated USING (owner_id = (SELECT auth.uid()));
REVOKE SELECT ON public.stores FROM anon;
DROP POLICY "View published merchant images" ON storage.objects;
CREATE POLICY "Owners read own merchant images" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'merchant-images' AND owner_id = (SELECT auth.uid())::text AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);