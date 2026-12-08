import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

// The directory view preserves store-column nullability and omits account IDs.
type PublicStore = Omit<Database["public"]["Tables"]["stores"]["Row"], "owner_id">;

export type Kind = "produto" | "servico" | "promocao";
export const kindLabel: Record<Kind, string> = {
  produto: "Produto",
  servico: "Serviço",
  promocao: "Promoção",
};

export function formatPrice(cents: number | null) {
  if (cents === null) return null;
  if (cents === 0) return "Grátis";
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/** Stable 1–5 pick from a string, so a store keeps the same gem color everywhere. */
export function gemIndex(seed: string) {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return (h % 5) + 1;
}

/** Percentage off when there is an old price higher than the current one. */
export function discountPercent(price: number | null, old: number | null) {
  if (price === null || old === null || old <= 0 || old <= price) return null;
  return Math.round((1 - price / old) * 100);
}

/** Lowercase and strip accents so "pizzaria" matches "Pizzaría" and "açaí" matches "acai". */
export function normalizeText(value: string | null | undefined) {
  return (value ?? "")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

export const homeQuery = queryOptions({
  queryKey: ["home"],
  queryFn: async () => {
    const [stores, listings, categories] = await Promise.all([
      supabase.from("public_store_directory").select("*").order("name").overrideTypes<PublicStore[], { merge: false }>(),
      supabase
        .from("listings")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase.from("categories").select("*").order("name"),
    ]);
    if (stores.error) throw stores.error;
    if (listings.error) throw listings.error;
    if (categories.error) throw categories.error;
    const directory = stores.data.map((store) => ({
      ...store,
      categories: categories.data.find((category) => category.id === store.category_id) ?? null,
    }));
    return {
      stores: directory,
      listings: listings.data.map((listing) => ({
        ...listing,
        stores: directory.find((store) => store.id === listing.store_id) ?? null,
      })),
      categories: categories.data,
    };
  },
});

export const storeQuery = (slug: string) =>
  queryOptions({
    queryKey: ["store", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("public_store_directory")
        .select("*")
        .eq("slug", slug)
        .overrideTypes<PublicStore[], { merge: false }>();
      if (error) throw error;
      const store = data[0];
      if (!store) return null;
      const [category, listings] = await Promise.all([
        supabase.from("categories").select("name, slug").eq("id", store.category_id).maybeSingle(),
        supabase.from("listings").select("*").eq("store_id", store.id),
      ]);
      if (category.error) throw category.error;
      if (listings.error) throw listings.error;
      return { ...store, categories: category.data, listings: listings.data };
    },
  });
