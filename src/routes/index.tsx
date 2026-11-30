import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState, type CSSProperties, type FormEvent } from "react";
import { Crown, MapPin, Megaphone, Search, Tag } from "lucide-react";
import { discountPercent, formatPrice, homeQuery, normalizeText } from "@/lib/mall";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { VipBanner, type BannerSlide } from "@/components/VipBanner";
import { ListingCard } from "@/components/ListingCard";
import { StoreCard } from "@/components/StoreCard";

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

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/** Most VIP ads the banner rotates through before the open ad slot. */
const MAX_BANNER_ADS = 6;

function Index() {
  const { data } = useSuspenseQuery(homeQuery);
  const [cat, setCat] = useState<string | null>(null);
  const [q, setQ] = useState("");

  const promos = data.listings.filter((l) => l.kind === "promocao").slice(0, 8);

  // Each VIP store becomes one banner ad, carrying its best-discounted promotion.
  const slides = useMemo<BannerSlide[]>(
    () =>
      data.stores
        .filter((s) => s.is_vip)
        .slice(0, MAX_BANNER_ADS)
        .map((s) => {
          const best = data.listings
            .filter((l) => l.kind === "promocao" && l.stores?.slug === s.slug)
            .sort(
              (a, b) =>
                (discountPercent(b.price_cents, b.old_price_cents) ?? 0) -
                (discountPercent(a.price_cents, a.old_price_cents) ?? 0),
            )[0];
          return {
            id: s.id,
            name: s.name,
            slug: s.slug,
            tagline: s.tagline,
            neighborhood: s.neighborhood,
            category: s.categories?.name ?? null,
            offer: best
              ? {
                  title: best.title,
                  price: formatPrice(best.price_cents),
                  old: formatPrice(best.old_price_cents),
                  off: discountPercent(best.price_cents, best.old_price_cents),
                }
              : null,
          };
        }),
    [data.stores, data.listings],
  );

  const term = normalizeText(q.trim());
  // A search also finds a store through the title of any of its offers.
  const slugsByListing = useMemo(() => {
    const set = new Set<string>();
    if (!term) return set;
    for (const l of data.listings)
      if (l.stores?.slug && normalizeText(l.title).includes(term)) set.add(l.stores.slug);
    return set;
  }, [term, data.listings]);
  const stores = data.stores.filter((s) => {
    if (cat && s.category_id !== cat) return false;
    if (!term) return true;
    return (
      [s.name, s.tagline, s.neighborhood, s.categories?.name].some((v) =>
        normalizeText(v).includes(term),
      ) || slugsByListing.has(s.slug)
    );
  });

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    document.getElementById("lojas")?.scrollIntoView({ behavior: "smooth" });
  };
  const clearFilters = () => {
    setQ("");
    setCat(null);
  };

  const chip = (active: boolean) =>
    `shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${active ? "border-ink bg-ink text-ink-foreground" : "bg-card hover:bg-accent"}`;

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <section className="mx-auto max-w-6xl px-4 pt-8 md:pt-12">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] md:items-end md:gap-14">
            <div>
              <p className="rise-in inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 text-sm font-medium text-secondary-foreground">
                <MapPin className="h-4 w-4 text-primary" aria-hidden="true" /> Conselheiro Lafaiete,
                MG
              </p>
              <h1
                className="rise-in mt-4 text-[2.5rem] font-semibold leading-[1.02] sm:text-6xl"
                style={delay(80)}
              >
                Tudo o que Lafaiete oferece, num só lugar.
              </h1>
            </div>
            <div className="rise-in" style={delay(160)}>
              <p className="mb-4 text-lg leading-relaxed text-muted-foreground">
                Encontre lojas, produtos, serviços e promoções do comércio local.
              </p>
              <form
                role="search"
                onSubmit={onSearch}
                className="flex items-center gap-2 rounded-full bg-card p-2 pl-5 shadow-soft ring-1 ring-border focus-within:ring-2 focus-within:ring-primary"
              >
                <label htmlFor="busca" className="sr-only">
                  Buscar lojas, produtos e serviços
                </label>
                <Search className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                <input
                  id="busca"
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Buscar na cidade"
                  className="min-w-0 flex-1 bg-transparent py-2 text-base outline-none placeholder:text-muted-foreground/70 focus-visible:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  Buscar
                </button>
              </form>
              <p className="mt-2 h-5 text-sm text-muted-foreground" aria-live="polite">
                {term
                  ? `${stores.length} ${stores.length === 1 ? "loja encontrada" : "lojas encontradas"}`
                  : ""}
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 pt-6 md:pt-8">
          <VipBanner slides={slides} />
        </section>

        <div className="mx-auto max-w-6xl space-y-16 px-4 py-16 md:space-y-24 md:py-24">
          <section
            id="promocoes"
            aria-labelledby="promocoes-titulo"
            className="rounded-[2rem] bg-surface p-5 sm:p-8 md:p-10"
          >
            <div className="mb-6 md:mb-8">
              <h2 id="promocoes-titulo" className="text-3xl font-semibold md:text-4xl">
                Promoções da semana
              </h2>
              <p className="mt-1.5 text-muted-foreground">Ofertas das lojas da cidade.</p>
            </div>
            {promos.length > 0 ? (
              <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
                {promos.map((l) => (
                  <div key={l.id} className="flex w-[80%] shrink-0 snap-start sm:w-auto">
                    <ListingCard l={l} />
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-3xl border border-dashed border-primary/30 p-8 text-center text-muted-foreground">
                Nenhuma promoção por enquanto. Volte em breve.
              </p>
            )}
          </section>

          <section id="lojas" aria-labelledby="lojas-titulo">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
              <div>
                <h2 id="lojas-titulo" className="text-3xl font-semibold md:text-4xl">
                  Lojas e prestadores
                </h2>
                <p className="mt-1.5 text-muted-foreground">
                  Escolha uma categoria ou use a busca no topo da página.
                </p>
              </div>
              <p className="text-sm font-medium text-muted-foreground">
                {stores.length} {stores.length === 1 ? "resultado" : "resultados"}
              </p>
            </div>
            <div className="no-scrollbar -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
              <button
                type="button"
                aria-pressed={!cat}
                onClick={() => setCat(null)}
                className={chip(!cat)}
              >
                Todas
              </button>
              {data.categories.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={cat === c.id}
                  onClick={() => setCat(c.id)}
                  className={chip(cat === c.id)}
                >
                  {c.name}
                </button>
              ))}
            </div>
            {stores.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {stores.map((s) => (
                  <StoreCard key={s.id} s={s} />
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed p-10 text-center">
                <p className="font-display text-xl font-semibold">Nenhuma loja encontrada</p>
                <p className="mt-1.5 text-muted-foreground">
                  Tente outra palavra ou escolha outra categoria.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-5 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-ink-foreground hover:opacity-90"
                >
                  Limpar filtros
                </button>
              </div>
            )}
          </section>

          <section
            id="anuncie"
            aria-labelledby="anuncie-titulo"
            className="rounded-[2rem] bg-ink p-8 text-ink-foreground md:p-14"
          >
            <div className="grid gap-10 md:grid-cols-[1.1fr_1fr] md:items-center">
              <div>
                <Megaphone className="h-8 w-8 text-gold" aria-hidden="true" />
                <h2 id="anuncie-titulo" className="mt-4 text-3xl font-semibold md:text-5xl">
                  Anuncie sua loja
                </h2>
                <p className="mt-3 max-w-md text-lg leading-relaxed text-ink-foreground/75">
                  Divulgue produtos, serviços e promoções para toda Conselheiro Lafaiete.
                </p>
              </div>
              <ul className="space-y-3">
                <li className="flex gap-4 rounded-2xl bg-white/5 p-5">
                  <Tag className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">Produtos, serviços e promoções</p>
                    <p className="mt-0.5 text-sm text-ink-foreground/70">
                      Mostre o que sua loja vende e as ofertas do momento.
                    </p>
                  </div>
                </li>
                <li className="flex gap-4 rounded-2xl bg-white/5 p-5">
                  <Crown className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">Banner VIP na página inicial</p>
                    <p className="mt-0.5 text-sm text-ink-foreground/70">
                      Sua loja aparece em destaque no banner do topo, com sua melhor promoção.
                    </p>
                  </div>
                </li>
              </ul>
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
