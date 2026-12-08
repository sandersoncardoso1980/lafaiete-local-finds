import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crown,
  MapPin,
  Heart,
  Shirt,
  Utensils,
  House,
  Smartphone,
  Wrench,
  Pause,
  Play,
  Search,
  Store,
  Tag,
} from "lucide-react";
import { discountPercent, formatPrice, homeQuery, normalizeText } from "@/lib/mall";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ListingCard } from "@/components/ListingCard";
import { StoreCard } from "@/components/StoreCard";
import { MerchantImage } from "@/components/MerchantImage";
import { Button } from "@/components/ui/button";
import { StoreMark, VipBadge } from "@/components/StoreMark";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Lafaiete Shopping Virtual — lojas, promoções e serviços" },
      {
        name: "description",
        content:
          "O shopping virtual de Conselheiro Lafaiete: encontre lojas, produtos, serviços e promoções da cidade.",
      },
      { property: "og:title", content: "Lafaiete Shopping Virtual" },
      {
        property: "og:description",
        content: "Lojas, produtos, serviços e promoções de Conselheiro Lafaiete.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(homeQuery),
  component: Index,
});

function Index() {
  const { data } = useSuspenseQuery(homeQuery);
  const [cat, setCat] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const vips = useMemo(() => data.stores.filter((s) => s.is_vip), [data.stores]);
  const promos = useMemo(
    () => data.listings.filter((l) => l.kind === "promocao").slice(0, 8),
    [data.listings],
  );
  const featured = promos.slice(0, 3);
  const safeSlideIndex = vips.length > 0 ? activeSlide % vips.length : 0;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setIsPaused(true);
  }, []);

  useEffect(() => {
    if (vips.length <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % vips.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [vips.length, isPaused]);

  const prevSlide = () => {
    if (vips.length <= 1) return;
    setActiveSlide((prev) => (prev - 1 + vips.length) % vips.length);
  };

  const nextSlide = () => {
    if (vips.length <= 1) return;
    setActiveSlide((prev) => (prev + 1) % vips.length);
  };

  const term = normalizeText(q.trim());
  const slugsByListing = useMemo(() => {
    const set = new Set<string>();
    if (!term) return set;
    for (const l of data.listings) {
      if (l.stores?.slug && normalizeText(l.title).includes(term)) set.add(l.stores.slug);
    }
    return set;
  }, [term, data.listings]);

  const stores = useMemo(
    () =>
      data.stores.filter((s) => {
        if (cat && s.category_id !== cat) return false;
        if (!term) return true;
        return (
          [s.name, s.tagline, s.neighborhood, s.categories?.name].some((v) =>
            normalizeText(v).includes(term),
          ) || slugsByListing.has(s.slug)
        );
      }),
    [data.stores, cat, term, slugsByListing],
  );

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    document.getElementById("lojas")?.scrollIntoView({ behavior: "smooth" });
  };

  const clearFilters = () => {
    setQ("");
    setCat(null);
  };

  const currentVip = vips[safeSlideIndex];
  const currentVipPromo = useMemo(() => {
    if (!currentVip) return null;
    return (
      data.listings.find(
        (l) => l.store_id === currentVip.id || l.stores?.slug === currentVip.slug,
      ) ?? null
    );
  }, [currentVip, data.listings]);
  const currentVipDiscount = currentVipPromo
    ? discountPercent(currentVipPromo.price_cents, currentVipPromo.old_price_cents)
    : null;

  return (
    <div className="min-h-dvh overflow-x-clip bg-background text-foreground selection:bg-primary/15 selection:text-primary">
      <SiteHeader />

      <main>
        <section className="border-b bg-surface/60 pb-8 pt-9 sm:pb-10 sm:pt-12">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-3xl text-center rise-in">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-primary">
                <MapPin className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                Conselheiro Lafaiete • MG
              </div>
              <p className="mt-4 font-display text-4xl font-bold text-primary sm:text-5xl">LAF360<span className="text-foreground">.</span></p>
              <h1 className="mt-2 text-balance text-2xl font-semibold sm:text-4xl">Seu shopping em Lafaiete.</h1>
              <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Lojas que você conhece. Descobertas que você vai adorar.
                <span className="mt-1 block text-sm">Produtos, serviços e ofertas locais. Para você, sempre grátis.</span>
              </p>

              <form
                role="search"
                onSubmit={onSearch}
                className="mx-auto mt-6 flex w-full max-w-2xl items-center gap-2 rounded-full border bg-card p-2 pl-4 shadow-soft transition focus-within:border-primary/60 focus-within:ring-4 focus-within:ring-primary/10 sm:rounded-full"
              >
                <label htmlFor="busca" className="sr-only">Buscar lojas, produtos e serviços</label>
                <Search className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                <input
                  id="busca"
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="O que você procura hoje?"
                  className="min-w-0 flex-1 bg-transparent py-2 text-base outline-none placeholder:text-muted-foreground sm:text-[15px]"
                />
                {q && (
                  <Button variant="ghost"
                    type="button"
                    onClick={() => setQ("")}
                    className="hidden rounded-full px-2.5 py-1 text-xs font-medium text-muted-foreground transition hover:bg-accent hover:text-foreground sm:inline-flex"
                  >
                    Limpar
                  </Button>
                )}
                <Button
                  type="submit"
                  className="inline-flex shrink-0 items-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 sm:rounded-full sm:px-6"
                >
                  Buscar
                </Button>
              </form>

              {term && (
                <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm text-muted-foreground" aria-live="polite">
                  <span>
                    <strong className="font-semibold text-foreground">{stores.length}</strong>{" "}
                    {stores.length === 1 ? "loja encontrada" : "lojas encontradas"} para “{q}”
                  </span>
                  <Button variant="ghost" type="button" onClick={clearFilters} className="text-xs font-semibold text-primary hover:underline">
                    Limpar filtro
                  </Button>
                </div>
              )}
            </div>

            <section id="lojas" className="scroll-mt-20 py-8 sm:py-12">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <Store className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  Perto de você
                </div>
                <h2 className="mt-1 text-2xl font-bold sm:text-3xl">Lojas e serviços em Lafaiete</h2>
              </div>
              <p className="text-sm text-muted-foreground">
                {stores.length} {stores.length === 1 ? "estabelecimento" : "estabelecimentos"}
              </p>
            </div>

            {stores.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
                {stores.map((store) => <StoreCard key={store.id} s={store} />)}
              </div>
            ) : (
              <div className="rounded-3xl border bg-card px-5 py-12 text-center sm:px-6">
                <p className="font-semibold">Nenhuma loja encontrada com os filtros atuais</p>
                <p className="mx-auto mt-1.5 max-w-md text-sm text-muted-foreground">
                  Tente outro nome, produto, bairro ou categoria.
                </p>
                <Button variant="ghost" type="button" onClick={clearFilters} className="mt-5 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90">
                  Limpar busca e filtros
                </Button>
              </div>
            )}
          </div>
        </section>

        {promos.length > 3 && (
          <section id="promocoes-todas" className="scroll-mt-20 border-y bg-blush/40 py-10 sm:py-14">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <div className="mb-6">
                <span className="text-xs font-semibold uppercase tracking-wider text-primary">Mais oportunidades</span>
                <h2 className="mt-1 text-2xl font-bold sm:text-3xl">Outras promoções da cidade</h2>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
                {promos.slice(3).map((listing) => <ListingCard key={listing.id} l={listing} />)}
              </div>
            </div>
          </section>
        )}

        <section id="anuncie" className="scroll-mt-20 border-t bg-secondary/60 py-10 sm:py-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-col items-start justify-between gap-5 py-3 text-foreground md:flex-row md:items-center">
              <div>
                <p className="text-sm font-medium text-primary">Para comerciantes e prestadores de serviço</p>
                <h2 className="mt-1 text-2xl font-bold sm:text-3xl">Seu negócio também pode estar aqui</h2>
                <p className="mt-2 max-w-2xl text-muted-foreground">
                  Cadastre seu estabelecimento e divulgue produtos, serviços e promoções para Lafaiete.
                </p>
              </div>
              <Button asChild className="h-11 shrink-0 rounded-full px-5"><Link to="/painel">
                Acessar área do lojista <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link></Button>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
