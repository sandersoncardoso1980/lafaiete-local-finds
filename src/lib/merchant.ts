import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { MERCHANT_IMAGE_BUCKET, validateMerchantImageFiles } from "@/lib/merchant-images";
import { getMerchantSubscription } from "@/lib/stripe.functions";

export const merchantQuery = queryOptions({
  queryKey: ["merchant"],
  queryFn: async () => {
    const [{ data: auth, error: authError }, subscription] = await Promise.all([
      supabase.auth.getUser(),
      getMerchantSubscription(),
    ]);
    if (authError || !auth.user) throw new Error("Entre para acessar sua loja.");
    const [stores, categories] = await Promise.all([
      supabase.from("stores").select("*, listings(*)").eq("owner_id", auth.user.id).order("created_at", { ascending: false }).limit(100),
      supabase.from("categories").select("*").order("name").limit(100),
    ]);
    if (stores.error) throw stores.error;
    if (categories.error) throw categories.error;
    return { stores: stores.data, categories: categories.data, userId: auth.user.id, subscription };
  },
});

export async function uploadMerchantImage(file: File, userId: string) {
  validateMerchantImageFiles([file]);
  const ext = file.type === "image/jpeg" ? "jpg" : file.type === "image/png" ? "png" : "webp";
  const path = `${userId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(MERCHANT_IMAGE_BUCKET).upload(path, file, { upsert: false, contentType: file.type });
  if (error) throw new Error("Não foi possível enviar a foto. Tente novamente.");
  return path;
}

export async function removeMerchantImage(path: string | null | undefined) {
  if (!path) return;
  await supabase.storage.from(MERCHANT_IMAGE_BUCKET).remove([path]);
}

export function parseMerchantPrice(value: string) {
  if (!value.trim()) return null;
  const number = Number(value.trim().replace(",", "."));
  if (!Number.isFinite(number) || number < 0) throw new Error("Informe um preço válido.");
  return Math.round(number * 100);
}

export function merchantSlug(name: string) {
  return name.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "estabelecimento";
}