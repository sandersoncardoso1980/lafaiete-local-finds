import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type Kind = "produto" | "servico" | "promocao";
export const kindLabel: Record<Kind, string> = { produto: "Produto", servico: "Serviço", promocao: "Promoção" };

export function formatPrice(cents: number | null) {
  if (cents === null) return null;
  if (cents === 0) return "Grátis";
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export const homeQuery = queryOptions({
  queryKey: ["home"],
  queryFn: async () => {
    const [stores, listings, categories] = await Promise.all([
      supabase.from("stores").select("*, categories(name, slug)").order("name"),
      supabase.from("listings").select("*, stores(name, slug)").order("created_at", { ascending: false }),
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
