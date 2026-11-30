import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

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
      supabase.from("stores").select("*, categories(name, slug)").order("name"),
      supabase
        .from("listings")
        .select("*, stores(name, slug)")
        .order("created_at", { ascending: false }),
      supabase.from("categories").select("*").order("name"),
    ]);
    if (stores.error) throw stores.error;
    if (listings.error) throw listings.error;
    if (categories.error) throw categories.error;
    return { stores: stores.data, listings: listings.data, categories: categories.data };
  },
});

export const storeQuery = (slug: string) =>
  queryOptions({
    queryKey: ["store", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("stores")
        .select("*, categories(name, slug), listings(*)")
        .eq("slug", slug)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
