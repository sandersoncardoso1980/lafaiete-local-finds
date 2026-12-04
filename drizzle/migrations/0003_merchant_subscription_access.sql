CREATE TABLE public.merchant_subscriptions (
  user_id UUID PRIMARY KEY,
  status TEXT NOT NULL DEFAULT 'inactive' CHECK (status IN ('inactive', 'active', 'trialing', 'past_due', 'canceled')),
  access_source TEXT NOT NULL DEFAULT 'stripe' CHECK (access_source IN ('stripe', 'cortesia')),
  stripe_customer_id TEXT UNIQUE,
  stripe_subscription_id TEXT UNIQUE,
  current_period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.merchant_subscriptions TO authenticated;
GRANT ALL ON public.merchant_subscriptions TO service_role;

ALTER TABLE public.merchant_subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Merchants read own subscription"
ON public.merchant_subscriptions FOR SELECT TO authenticated
USING (user_id = (select auth.uid()));

INSERT INTO public.merchant_subscriptions (user_id, status, access_source)
VALUES ('8f13ee1c-0109-4ec2-8c3a-8af2b6c04521', 'active', 'cortesia');

DROP POLICY "Owners create stores" ON public.stores;
CREATE POLICY "Owners create stores"
ON public.stores FOR INSERT TO authenticated
WITH CHECK (
  owner_id = (select auth.uid())
  AND is_vip = false
  AND (cover_path IS NULL OR split_part(cover_path, '/', 1) = ((select auth.uid()))::text)
  AND EXISTS (
    SELECT 1 FROM public.merchant_subscriptions ms
    WHERE ms.user_id = (select auth.uid())
      AND (
        (ms.access_source = 'cortesia' AND ms.status = 'active')
        OR (ms.access_source = 'stripe' AND ms.status IN ('active', 'trialing') AND ms.current_period_end > now())
      )
  )
);

DROP POLICY "Owners edit stores" ON public.stores;
CREATE POLICY "Owners edit stores"
ON public.stores FOR UPDATE TO authenticated
USING (
  owner_id = (select auth.uid())
  AND EXISTS (
    SELECT 1 FROM public.merchant_subscriptions ms
    WHERE ms.user_id = (select auth.uid())
      AND (
        (ms.access_source = 'cortesia' AND ms.status = 'active')
        OR (ms.access_source = 'stripe' AND ms.status IN ('active', 'trialing') AND ms.current_period_end > now())
      )
  )
)
WITH CHECK (
  owner_id = (select auth.uid())
  AND (cover_path IS NULL OR split_part(cover_path, '/', 1) = ((select auth.uid()))::text)
  AND EXISTS (
    SELECT 1 FROM public.merchant_subscriptions ms
    WHERE ms.user_id = (select auth.uid())
      AND (
        (ms.access_source = 'cortesia' AND ms.status = 'active')
        OR (ms.access_source = 'stripe' AND ms.status IN ('active', 'trialing') AND ms.current_period_end > now())
      )
  )
);

DROP POLICY "Owners create listings" ON public.listings;
CREATE POLICY "Owners create listings"
ON public.listings FOR INSERT TO authenticated
WITH CHECK (
  EXISTS (SELECT 1 FROM public.stores s WHERE s.id = listings.store_id AND s.owner_id = (select auth.uid()))
  AND (image_path IS NULL OR split_part(image_path, '/', 1) = ((select auth.uid()))::text)
  AND EXISTS (
    SELECT 1 FROM public.merchant_subscriptions ms
    WHERE ms.user_id = (select auth.uid())
      AND (
        (ms.access_source = 'cortesia' AND ms.status = 'active')
        OR (ms.access_source = 'stripe' AND ms.status IN ('active', 'trialing') AND ms.current_period_end > now())
      )
  )
);

DROP POLICY "Owners edit listings" ON public.listings;
CREATE POLICY "Owners edit listings"
ON public.listings FOR UPDATE TO authenticated
USING (
  EXISTS (SELECT 1 FROM public.stores s WHERE s.id = listings.store_id AND s.owner_id = (select auth.uid()))
  AND EXISTS (
    SELECT 1 FROM public.merchant_subscriptions ms
    WHERE ms.user_id = (select auth.uid())
      AND (
        (ms.access_source = 'cortesia' AND ms.status = 'active')
        OR (ms.access_source = 'stripe' AND ms.status IN ('active', 'trialing') AND ms.current_period_end > now())
      )
  )
)
WITH CHECK (
  EXISTS (SELECT 1 FROM public.stores s WHERE s.id = listings.store_id AND s.owner_id = (select auth.uid()))
  AND (image_path IS NULL OR split_part(image_path, '/', 1) = ((select auth.uid()))::text)
  AND EXISTS (
    SELECT 1 FROM public.merchant_subscriptions ms
    WHERE ms.user_id = (select auth.uid())
      AND (
        (ms.access_source = 'cortesia' AND ms.status = 'active')
        OR (ms.access_source = 'stripe' AND ms.status IN ('active', 'trialing') AND ms.current_period_end > now())
      )
  )
);

DROP POLICY "Owners delete listings" ON public.listings;
CREATE POLICY "Owners delete listings"
ON public.listings FOR DELETE TO authenticated
USING (
  EXISTS (SELECT 1 FROM public.stores s WHERE s.id = listings.store_id AND s.owner_id = (select auth.uid()))
  AND EXISTS (
    SELECT 1 FROM public.merchant_subscriptions ms
    WHERE ms.user_id = (select auth.uid())
      AND (
        (ms.access_source = 'cortesia' AND ms.status = 'active')
        OR (ms.access_source = 'stripe' AND ms.status IN ('active', 'trialing') AND ms.current_period_end > now())
      )
  )
);

DROP POLICY "Upload own merchant images" ON storage.objects;
CREATE POLICY "Upload own merchant images"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'merchant-images'
  AND (storage.foldername(name))[1] = ((select auth.uid()))::text
  AND EXISTS (
    SELECT 1 FROM public.merchant_subscriptions ms
    WHERE ms.user_id = (select auth.uid())
      AND (
        (ms.access_source = 'cortesia' AND ms.status = 'active')
        OR (ms.access_source = 'stripe' AND ms.status IN ('active', 'trialing') AND ms.current_period_end > now())
      )
  )
);

DROP POLICY "Update own merchant images" ON storage.objects;
CREATE POLICY "Update own merchant images"
ON storage.objects FOR UPDATE TO authenticated
USING (
  bucket_id = 'merchant-images'
  AND (storage.foldername(name))[1] = ((select auth.uid()))::text
  AND EXISTS (
    SELECT 1 FROM public.merchant_subscriptions ms
    WHERE ms.user_id = (select auth.uid())
      AND (
        (ms.access_source = 'cortesia' AND ms.status = 'active')
        OR (ms.access_source = 'stripe' AND ms.status IN ('active', 'trialing') AND ms.current_period_end > now())
      )
  )
)
WITH CHECK (
  bucket_id = 'merchant-images'
  AND (storage.foldername(name))[1] = ((select auth.uid()))::text
  AND EXISTS (
    SELECT 1 FROM public.merchant_subscriptions ms
    WHERE ms.user_id = (select auth.uid())
      AND (
        (ms.access_source = 'cortesia' AND ms.status = 'active')
        OR (ms.access_source = 'stripe' AND ms.status IN ('active', 'trialing') AND ms.current_period_end > now())
      )
  )
);