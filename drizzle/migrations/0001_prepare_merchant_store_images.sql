ALTER TABLE public.stores ADD COLUMN owner_id uuid, ADD COLUMN cover_path text;
ALTER TABLE public.listings ADD COLUMN image_path text;
CREATE INDEX stores_owner_id_idx ON public.stores(owner_id);
CREATE INDEX IF NOT EXISTS listings_store_id_idx ON public.listings(store_id);
CREATE INDEX IF NOT EXISTS stores_category_id_idx ON public.stores(category_id);
CREATE POLICY "View published merchant images" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'merchant-images' AND (EXISTS (SELECT 1 FROM public.stores WHERE cover_path = storage.objects.name) OR EXISTS (SELECT 1 FROM public.listings WHERE image_path = storage.objects.name)));
CREATE POLICY "Upload own merchant images" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'merchant-images' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY "Update own merchant images" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'merchant-images' AND (storage.foldername(name))[1] = (select auth.uid())::text) WITH CHECK (bucket_id = 'merchant-images' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY "Delete own merchant images" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'merchant-images' AND (storage.foldername(name))[1] = (select auth.uid())::text);