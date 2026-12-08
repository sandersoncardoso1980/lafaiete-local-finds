import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { MERCHANT_IMAGE_BUCKET } from "@/lib/merchant-images";
import {
  publicImagePath,
  PUBLIC_IMAGE_URL_SECONDS,
  requirePublishedImageReference,
} from "@/lib/public-image-access";

export const getPublishedImageUrl = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => publicImagePath.parse(input))
  .handler(async ({ data: path }) => {
    const key =
      process.env["SUPABASE_PUBLISHABLE_KEY"] ?? import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
    const url = process.env["SUPABASE_URL"] ?? import.meta.env["VITE_SUPABASE_URL"];
    const publicClient = createClient<Database>(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) => {
          const headers = new Headers(init?.headers);
          if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`)
            headers.delete("Authorization");
          headers.set("apikey", key);
          return fetch(input, { ...init, headers });
        },
      },
    });
    // Authorize through public, read-only projections before any privileged signing.
    // The caller cannot choose the bucket, expiry, or an unreferenced upload.
    // A logo is a published reference too: it lives in stores.logo_path, not cover_path.
    const [stores, listings, logos] = await Promise.all([
      publicClient.from("public_store_directory").select("id").eq("cover_path", path).limit(1),
      publicClient.from("listings").select("id").eq("image_path", path).limit(1),
      publicClient.from("public_store_directory").select("id").eq("logo_path", path).limit(1),
    ]);
    if (stores.error || listings.error || logos.error) throw new Error("Foto indisponível.");
    requirePublishedImageReference(stores.data.length, listings.data.length, logos.data.length);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin.storage
      .from(MERCHANT_IMAGE_BUCKET)
      .createSignedUrl(path, PUBLIC_IMAGE_URL_SECONDS);
    if (error || !data) throw new Error("Foto indisponível.");
    // Server-side backend addresses are not necessarily browser-reachable.
    const signed = new URL(data.signedUrl);
    const browserBase = new URL(import.meta.env["VITE_SUPABASE_URL"]);
    return `${browserBase.origin}${browserBase.pathname.replace(/\/$/, "")}${signed.pathname}${signed.search}`;
  });
