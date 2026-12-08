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
  MessageCircle,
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

  const categoryBtnBase =
    "shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-colors";
  const categoryBtnActive = "border-primary bg-primary text-primary-foreground shadow-xs";
  const categoryBtnIdle = "bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground";

  return (
    <div className="min-h-dvh overflow-x-clip bg-background text-foreground selection:bg-primary/15 selection:text-primary">
      <SiteHeader />

      <main>
        <section className="border-b bg-surface/60 py-10 sm:py-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-3xl text-center">
              <div className="inline-flex items-center gap-2 rounded-full border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-xs">
                <MapPin className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                Conselheiro Lafaiete • MG
              </div>
              <h1 className="mt-5 text-balance text-3xl font-bold tracking-tight min-[400px]:text-4xl sm:text-5xl lg:text-[3.4rem] lg:leading-[1.08]">
                Tudo o que Lafaiete tem, <span className="text-primary">em um só lugar.</span>
              </h1>
              <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Encontre lojas, ofertas e serviços da cidade e fale direto com quem vende. Para o cliente, é sempre grátis.
              </p>

              <form
                role="search"
                onSubmit={onSearch}
                className="mx-auto mt-7 flex w-full max-w-2xl items-center gap-2 rounded-2xl border bg-card p-2 pl-4 shadow-soft transition focus-within:border-primary/60 focus-within:ring-4 focus-within:ring-primary/10 sm:rounded-full"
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
                  <button
                    type="button"
                    onClick={() => setQ("")}
                    className="hidden rounded-full px-2.5 py-1 text-xs font-medium text-muted-foreground transition hover:bg-accent hover:text-foreground sm:inline-flex"
                  >
                    Limpar
                  </button>
                )}
                <button
                  type="submit"
                  className="inline-flex shrink-0 items-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 sm:rounded-full sm:px-6"
                >
                  Buscar
                </button>
              </form>

              {term && (
                <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm text-muted-foreground" aria-live="polite">
                  <span>
                    <strong className="font-semibold text-foreground">{stores.length}</strong>{" "}
                    {stores.length === 1 ? "loja encontrada" : "lojas encontradas"} para “{q}”
                  </span>
                  <button type="button" onClick={clearFilters} className="text-xs font-semibold text-primary hover:underline">
                    Limpar filtro
                  </button>
                </div>
              )}
            </div>

            <ol className="mx-auto mt-8 grid max-w-4xl gap-3 sm:grid-cols-3">
              {[
                { icon: Search, title: "1. Busque", text: "Digite o produto, serviço ou loja." },
                { icon: Store, title: "2. Abra a vitrine", text: "Veja ofertas, contato e horário." },
                { icon: MessageCircle, title: "3. Fale com a loja", text: "Chame no WhatsApp e combine direto." },
              ].map((step) => (
                <li key={step.title} className="flex items-start gap-3 rounded-2xl border bg-card/80 p-4 text-left">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
                    <step.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span>
                    <strong className="block text-sm font-semibold">{step.title}</strong>
                    <span className="mt-0.5 block text-sm leading-snug text-muted-foreground">{step.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section aria-labelledby="vip-title" className="py-8 sm:py-12">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold-foreground">
                  <Crown className="h-4 w-4" aria-hidden="true" />
                  Comércios VIP
                </span>
                <h2 id="vip-title" className="mt-1 text-2xl font-bold sm:text-3xl">Destaques da nossa cidade</h2>
              </div>
              {vips.length > 1 && (
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setIsPaused((value) => !value)} aria-label={isPaused ? "Reproduzir destaques" : "Pausar destaques"} className="grid h-10 w-10 place-items-center rounded-full border bg-card transition hover:bg-accent">
                    {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                  </button>
                  <button type="button" onClick={prevSlide} aria-label="Anúncio VIP anterior" className="grid h-10 w-10 place-items-center rounded-full border bg-card transition hover:bg-accent">
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={nextSlide} aria-label="Próximo anúncio VIP" className="grid h-10 w-10 place-items-center rounded-full border bg-card transition hover:bg-accent">
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            {currentVip ? (
              <div
                aria-roledescription="carousel"
                aria-label="Anúncios de comércios VIP"
                className="overflow-hidden rounded-3xl border bg-card shadow-soft"
              >
                <div className="grid lg:grid-cols-[1.05fr_0.95fr]">
                  <div className="flex flex-col justify-center p-5 sm:p-8 lg:p-10">
                    <div className="flex flex-wrap items-center gap-2">
                      <VipBadge />
                      {currentVip.categories?.name && (
                        <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground">
                          {currentVip.categories.name}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-4 break-words text-2xl font-bold sm:text-3xl lg:text-4xl">{currentVip.name}</h3>
                    <p className="mt-2 max-w-xl leading-relaxed text-muted-foreground">
                      {currentVip.tagline || "Comércio local em destaque no Lafaiete Shopping Virtual."}
                    </p>

                    {currentVipPromo && (
                      <div className="mt-5 flex max-w-full flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl border border-gold/30 bg-gold/10 px-4 py-3 text-sm">
                        <Tag className="h-4 w-4 shrink-0 text-gold-foreground" aria-hidden="true" />
                        <span className="min-w-0 break-words font-semibold">{currentVipPromo.title}</span>
                        {currentVipPromo.price_cents != null && <span className="font-bold">• {formatPrice(currentVipPromo.price_cents)}</span>}
                        {currentVipDiscount !== null && currentVipDiscount > 0 && (
                          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">-{currentVipDiscount}%</span>
                        )}
                      </div>
                    )}

                    <div className="mt-5 space-y-2 text-sm text-muted-foreground">
                      {(currentVip.address || currentVip.neighborhood) && (
                        <p className="flex items-start gap-2">
                          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                          <span>{[currentVip.address, currentVip.neighborhood].filter(Boolean).join(" — ")}</span>
                        </p>
                      )}
                      {currentVip.hours && (
                        <p className="flex items-start gap-2">
                          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                          <span>{currentVip.hours}</span>
                        </p>
                      )}
                    </div>

                    <div className="mt-6 flex flex-col gap-3 min-[420px]:flex-row">
                      <Link to="/lojas/$slug" params={{ slug: currentVip.slug }} className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90">
                        Visitar loja <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      <a href="#lojas" className="inline-flex items-center justify-center rounded-full border bg-background px-5 py-2.5 text-sm font-medium transition hover:bg-accent">
                        Ver todas as lojas
                      </a>
                    </div>
                  </div>

                  {currentVip.cover_path ? (
                    <MerchantImage path={currentVip.cover_path} alt={`Foto de ${currentVip.name}`} className="min-h-64 w-full lg:min-h-[25rem]" />
                  ) : (
                    <div className="grid min-h-64 place-items-center bg-secondary lg:min-h-[25rem]">
                      <StoreMark name={currentVip.name} seed={currentVip.slug} className="h-28 w-28 rounded-3xl text-6xl" />
                    </div>
                  )}
                </div>

                {vips.length > 1 && (
                  <div className="flex items-center justify-center gap-2 border-t px-4 py-3">
                    {vips.map((vip, index) => {
                      const active = index === safeSlideIndex;
                      return (
                        <button
                          key={vip.id}
                          type="button"
                          onClick={() => setActiveSlide(index)}
                          aria-label={`Ver anúncio de ${vip.name}`}
                          aria-current={active ? "true" : "false"}
                          className={`h-2 rounded-full transition-all ${active ? "w-7 bg-primary" : "w-2 bg-border hover:bg-muted-foreground/50"}`}
                        />
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed bg-card p-8 text-center">
                <Crown className="mx-auto h-7 w-7 text-gold-foreground" aria-hidden="true" />
                <h3 className="mt-3 text-lg font-semibold">Espaço para comércios VIP</h3>
                <p className="mt-1 text-sm text-muted-foreground">Os anúncios em destaque aparecem aqui.</p>
              </div>
            )}
          </div>
        </section>

        {featured.length > 0 && (
          <section id="promocoes" className="scroll-mt-20 border-y bg-card py-10 sm:py-14">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <div className="mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-primary">Ofertas da cidade</span>
                  <h2 className="mt-1 text-2xl font-bold sm:text-3xl">Promoções em destaque</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Oportunidades para aproveitar direto com as lojas.</p>
                </div>
                {promos.length > 3 && (
                  <a href="#promocoes-todas" className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
                    Ver todas <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
                {featured.map((listing) => <ListingCard key={listing.id} l={listing} />)}
              </div>
            </div>
          </section>
        )}

        {data.categories.length > 0 && (
          <section className="py-8 sm:py-10" aria-labelledby="categorias-title">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                <h2 id="categorias-title" className="text-xl font-bold">O que você quer encontrar?</h2>
                {cat && (
                  <button type="button" onClick={() => setCat(null)} className="text-xs font-semibold text-primary hover:underline">
                    Mostrar todas as categorias
                  </button>
                )}
              </div>
              <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 no-scrollbar sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
                <button type="button" onClick={() => setCat(null)} className={`${categoryBtnBase} ${cat === null ? categoryBtnActive : categoryBtnIdle}`}>
                  Todas
                </button>
                {data.categories.map((category) => {
                  const isSelected = cat === category.id;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => setCat(isSelected ? null : category.id)}
                      aria-pressed={isSelected}
                      className={`${categoryBtnBase} ${isSelected ? categoryBtnActive : categoryBtnIdle}`}
                    >
                      {category.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}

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
                <button type="button" onClick={clearFilters} className="mt-5 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90">
                  Limpar busca e filtros
                </button>
              </div>
            )}
          </div>
        </section>

        {promos.length > 3 && (
          <section id="promocoes-todas" className="scroll-mt-20 border-y bg-card py-10 sm:py-14">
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

        <section id="anuncie" className="scroll-mt-20 py-10 sm:py-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-col items-start justify-between gap-5 rounded-3xl bg-ink p-6 text-ink-foreground sm:p-8 md:flex-row md:items-center">
              <div>
                <p className="text-sm font-medium text-ink-foreground/70">Para comerciantes e prestadores de serviço</p>
                <h2 className="mt-1 text-2xl font-bold sm:text-3xl">Seu negócio também pode estar aqui</h2>
                <p className="mt-2 max-w-2xl text-ink-foreground/75">
                  Cadastre seu estabelecimento e divulgue produtos, serviços e promoções para Lafaiete.
                </p>
              </div>
              <Link to="/painel" className="inline-flex shrink-0 items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90">
                Acessar área do lojista <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
