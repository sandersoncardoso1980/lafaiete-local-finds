import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState, type CSSProperties, type FormEvent } from "react";
import { Crown, MapPin, Search, Tag, Megaphone } from "lucide-react";
import { discountPercent, formatPrice, homeQuery, normalizeText } from "@/lib/mall";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { VipCarousel } from "@/components/VipCarousel";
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

function Index() {
  const { data } = useSuspenseQuery(homeQuery);
  const [cat, setCat] = useState<string | null>(null);
  const [q, setQ] = useState("");

  const vips = data.stores.filter((s) => s.is_vip);
  const promos = data.listings.filter((l) => l.kind === "promocao").slice(0, 8);
  const featured = promos.slice(0, 3);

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
        <section className="mx-auto max-w-6xl px-4 pt-4 sm:pt-6">
          <div className="rounded-[2rem] bg-surface px-6 py-10 sm:px-10 md:py-16 lg:grid lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-center lg:gap-12">
            <div>
              <p className="rise-in inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 text-sm font-medium text-secondary-foreground shadow-soft">
                <MapPin className="h-4 w-4 text-primary" aria-hidden="true" /> Conselheiro Lafaiete,
                MG
              </p>
              <h1
                className="rise-in mt-5 text-[2.75rem] font-semibold leading-[1.02] sm:text-6xl lg:text-[4.5rem]"
                style={delay(80)}
              >
                Tudo o que Lafaiete oferece, num só lugar.
              </h1>
              <p
                className="rise-in mt-5 max-w-md text-lg leading-relaxed text-muted-foreground"
                style={delay(160)}
              >
                Encontre lojas, produtos, serviços e promoções do comércio local.
              </p>
              <form
                role="search"
                onSubmit={onSearch}
                className="rise-in mt-8 flex max-w-xl items-center gap-2 rounded-full bg-card p-2 pl-5 shadow-soft ring-1 ring-border focus-within:ring-2 focus-within:ring-primary"
                style={delay(240)}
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
              <p className="mt-3 h-5 text-sm text-muted-foreground" aria-live="polite">
                {term
                  ? `${stores.length} ${stores.length === 1 ? "loja encontrada" : "lojas encontradas"}`
                  : ""}
              </p>
            </div>

            {featured.length > 0 && (
              <aside
                aria-label="Promoções em destaque"
                className="rise-in mt-10 hidden lg:mt-0 lg:block"
                style={delay(320)}
              >
                <div className="rounded-3xl bg-card p-3 shadow-lift">
                  <p className="flex items-center gap-2 px-3 pb-2 pt-3 font-semibold">
                    <Tag className="h-4 w-4 text-promo" aria-hidden="true" /> Promoções em destaque
                  </p>
                  <ul className="divide-y">
                    {featured.map((l) => {
                      const price = formatPrice(l.price_cents);
                      const off = discountPercent(l.price_cents, l.old_price_cents);
                      const body = (
                        <>
                          <div className="min-w-0">
                            <p className="truncate font-medium">{l.title}</p>
                            {l.stores && (
                              <p className="truncate text-sm text-muted-foreground">
                                {l.stores.name}
                              </p>
                            )}
                          </div>
                          <div className="shrink-0 text-right">
                            {price && (
                              <p className="font-display text-lg font-semibold leading-tight text-primary">
                                {price}
                              </p>
                            )}
                            {off !== null && (
                              <p className="text-xs font-semibold text-promo">{off}% de desconto</p>
                            )}
                          </div>
                        </>
                      );
                      const row = "flex items-center justify-between gap-4 rounded-2xl px-3 py-3";
                      return (
                        <li key={l.id}>
                          {l.stores ? (
                            <Link
                              to="/lojas/$slug"
                              params={{ slug: l.stores.slug }}
                              className={`${row} transition-colors hover:bg-accent/60`}
                            >
                              {body}
                            </Link>
                          ) : (
                            <div className={row}>{body}</div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </aside>
            )}
          </div>
        </section>

        <div className="mx-auto max-w-6xl space-y-20 px-4 py-14 md:space-y-28 md:py-20">
          <VipCarousel stores={vips} />

          <section id="promocoes" aria-labelledby="promocoes-titulo">
            <div className="mb-6">
              <h2 id="promocoes-titulo" className="text-3xl font-semibold md:text-4xl">
                Promoções da semana
              </h2>
              <p className="mt-1.5 text-muted-foreground">Ofertas das lojas da cidade.</p>
            </div>
            {promos.length > 0 ? (
              <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
                {promos.map((l) => (
                  <div key={l.id} className="flex w-[80%] shrink-0 snap-start sm:w-auto">
                    <ListingCard l={l} />
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-3xl border border-dashed p-8 text-center text-muted-foreground">
                Nenhuma promoção por enquanto. Volte em breve.
              </p>
            )}
          </section>

          <section id="lojas" aria-labelledby="lojas-titulo">
            <div className="mb-6">
              <h2 id="lojas-titulo" className="text-3xl font-semibold md:text-4xl">
                Lojas e prestadores
              </h2>
              <p className="mt-1.5 text-muted-foreground">
                Escolha uma categoria ou use a busca no topo da página.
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
                    <p className="font-semibold">Destaque VIP</p>
                    <p className="mt-0.5 text-sm text-ink-foreground/70">
                      Apareça em destaque na página inicial.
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
