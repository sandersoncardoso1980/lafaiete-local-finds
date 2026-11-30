import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crown,
  MapPin,
  Search,
  Sparkles,
  Store,
  Tag,
} from "lucide-react";
import { discountPercent, formatPrice, homeQuery, normalizeText } from "@/lib/mall";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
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

function Index() {
  const { data } = useSuspenseQuery(homeQuery);
  const [cat, setCat] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [videoError, setVideoError] = useState(false);

  const heroRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const vips = useMemo(() => data.stores.filter((s) => s.is_vip), [data.stores]);
  const promos = useMemo(
    () => data.listings.filter((l) => l.kind === "promocao").slice(0, 8),
    [data.listings],
  );
  const featured = promos.slice(0, 3);

  const safeSlideIndex = vips.length > 0 ? activeSlide % vips.length : 0;

  useEffect(() => {
    const heroEl = heroRef.current;
    const videoEl = videoRef.current;
    if (!heroEl || !videoEl) return;

    let rafId: number | null = null;
    let targetTime = 0;

    const updateTargetFromScroll = () => {
      const rect = heroEl.getBoundingClientRect();
      const scrollableDistance = Math.max(rect.height, window.innerHeight * 0.85);
      const scrolled = Math.min(Math.max(-rect.top, 0), scrollableDistance);
      const progress = scrolled / scrollableDistance;

      if (Number.isFinite(videoEl.duration) && videoEl.duration > 0) {
        targetTime = progress * Math.max(videoEl.duration - 0.05, 0);
      }

      if (rafId === null) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const renderFrame = () => {
      rafId = null;
      if (!videoEl || !Number.isFinite(videoEl.duration) || videoEl.duration <= 0) return;

      const diff = targetTime - videoEl.currentTime;
      if (Math.abs(diff) > 0.004) {
        if (!videoEl.seeking) {
          videoEl.currentTime += diff * 0.25;
        }
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const handleLoadedData = () => {
      videoEl.pause();
      if (videoEl.currentTime === 0) {
        videoEl.currentTime = 0.01;
      }
      updateTargetFromScroll();
    };

    videoEl.addEventListener("loadeddata", handleLoadedData);
    window.addEventListener("scroll", updateTargetFromScroll, { passive: true });
    window.addEventListener("resize", updateTargetFromScroll, { passive: true });

    updateTargetFromScroll();

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      videoEl.removeEventListener("loadeddata", handleLoadedData);
      window.removeEventListener("scroll", updateTargetFromScroll);
      window.removeEventListener("resize", updateTargetFromScroll);
    };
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
      if (l.stores?.slug && normalizeText(l.title).includes(term)) {
        set.add(l.stores.slug);
      }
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
    "shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition";
  const categoryBtnActive = "bg-slate-900 text-white shadow-xs";
  const categoryBtnIdle =
    "border border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 hover:bg-white";

  return (
    <div className="min-h-dvh overflow-x-clip bg-[#FAFBFD] text-slate-900 selection:bg-primary/15 selection:text-primary">
      <SiteHeader />

      <main>
        {/* HERO COM VÍDEO EM EVIDÊNCIA CONTROLADO PELO SCROLL */}
        <section
          ref={heroRef}
          className="relative overflow-hidden border-b border-slate-200/70 bg-white pt-6 pb-8 sm:pt-14 sm:pb-16"
        >
          {/* Camada de Vídeo em 100% de opacidade */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
            {!videoError && (
              <video
                ref={videoRef}
                src="/videos/lafaiete-hero.mp4"
                muted
                playsInline
                preload="auto"
                onError={() => setVideoError(true)}
                className="h-full w-full object-cover object-center opacity-100"
              />
            )}
            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#FAFBFD]/90 to-transparent" />
          </div>

          <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
            {/* Card de texto bem transparente para revelar o movimento do vídeo */}
            <div className="mx-auto max-w-3xl rounded-3xl border border-white/60 bg-white/45 px-4 py-6 text-center shadow-[0_12px_36px_-15px_rgba(15,23,42,0.14)] backdrop-blur-xs sm:px-10 sm:py-10">
              <div className="inline-flex max-w-full flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-full border border-white/80 bg-white/75 px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-2xs backdrop-blur-xs">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                <span>Conselheiro Lafaiete • MG</span>
                <span className="h-1 w-1 rounded-full bg-slate-400" aria-hidden="true" />
                <span className="text-slate-600">Vitrine local</span>
              </div>

              <h1 className="mt-4 text-balance text-3xl font-bold tracking-tight text-slate-900 drop-shadow-[0_1px_1px_rgba(255,255,255,0.75)] min-[400px]:text-4xl sm:mt-5 sm:text-5xl lg:text-[3.4rem] lg:leading-[1.08]">
                Tudo o que Lafaiete tem,{" "}
                <span className="text-primary">em um só lugar.</span>
              </h1>

              <p className="mx-auto mt-3 max-w-xl text-base font-medium leading-relaxed text-slate-800 drop-shadow-[0_1px_1px_rgba(255,255,255,0.7)] sm:mt-4 sm:text-lg">
                Encontre lojas, ofertas do dia e serviços da cidade com rapidez, clareza e contato direto.
              </p>

              {/* Barra de busca translúcida */}
              <form
                role="search"
                onSubmit={onSearch}
                className="mx-auto mt-6 flex w-full max-w-2xl items-center gap-2 rounded-2xl border border-white/80 bg-white/80 p-1.5 pl-3 shadow-[0_10px_30px_-12px_rgba(15,23,42,0.14)] backdrop-blur-sm transition-all focus-within:border-primary/60 focus-within:bg-white/95 focus-within:ring-4 focus-within:ring-primary/10 sm:mt-8 sm:rounded-full sm:p-2 sm:pl-5"
              >
                <label htmlFor="busca" className="sr-only">
                  Buscar lojas, produtos e serviços
                </label>
                <Search className="h-5 w-5 shrink-0 text-slate-500" aria-hidden="true" />
                <input
                  id="busca"
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Buscar loja, produto ou serviço..."
                  className="min-w-0 flex-1 bg-transparent py-2 text-base text-slate-900 outline-none placeholder:text-slate-500 sm:text-[15px]"
                />
                {q && (
                  <button
                    type="button"
                    onClick={() => setQ("")}
                    className="hidden rounded-full px-2.5 py-1 text-xs font-medium text-slate-500 transition hover:bg-white/70 hover:text-slate-800 sm:inline-flex"
                  >
                    Limpar
                  </button>
                )}
                <button
                  type="submit"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 active:scale-[0.99] sm:rounded-full sm:px-6"
                >
                  <span>Buscar</span>
                </button>
              </form>

              {term && (
                <div
                  className="mt-3.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm text-slate-800"
                  aria-live="polite"
                >
                  <span className="break-words">
                    <strong className="font-semibold text-slate-900">{stores.length}</strong>{" "}
                    {stores.length === 1 ? "loja encontrada" : "lojas encontradas"} para “{q}”
                  </span>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    Limpar filtro
                  </button>
                </div>
              )}
            </div>

            {/* BANNER CARROSSEL DE COMÉRCIOS VIP TRANSPARENTE */}
            <div
              aria-roledescription="carousel"
              aria-label="Anúncios de comércios VIP"
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
              className="mt-8 sm:mt-14"
            >
              <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 px-1">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/80 bg-amber-50/85 px-3 py-1 text-xs font-semibold text-amber-900 backdrop-blur-xs">
                    <Crown className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                    Comércios VIP
                  </span>
                  <span className="rounded-full bg-white/65 px-2.5 py-0.5 text-xs font-medium text-slate-700 backdrop-blur-xs sm:text-sm">
                    Anúncios em destaque no shopping
                  </span>
                </div>

                {vips.length > 1 && (
                  <div className="flex items-center gap-1.5">
                    <span className="mr-1 rounded-full bg-white/70 px-2 py-0.5 text-xs font-medium text-slate-700 backdrop-blur-xs">
                      {safeSlideIndex + 1} / {vips.length}
                    </span>
                    <button
                      type="button"
                      onClick={prevSlide}
                      aria-label="Anúncio VIP anterior"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-white/70 bg-white/75 text-slate-700 backdrop-blur-xs transition hover:bg-white/95 hover:text-slate-900 sm:h-8 sm:w-8"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={nextSlide}
                      aria-label="Próximo anúncio VIP"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-white/70 bg-white/75 text-slate-700 backdrop-blur-xs transition hover:bg-white/95 hover:text-slate-900 sm:h-8 sm:w-8"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>

              {currentVip ? (
                <div className="relative overflow-hidden rounded-3xl border border-white/70 bg-white/55 shadow-[0_16px_40px_-20px_rgba(15,23,42,0.16)] backdrop-blur-xs">
                  <div className="grid items-stretch gap-5 p-4 sm:gap-6 sm:p-8 lg:grid-cols-[1.2fr_0.95fr] lg:gap-10 lg:p-10">
                    {/* Coluna Principal do Anúncio */}
                    <div className="flex min-w-0 flex-col justify-between space-y-5 sm:space-y-6">
                      <div className="space-y-3.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded-md bg-slate-900/90 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">
                            <Sparkles className="h-3 w-3 text-amber-300" aria-hidden="true" />
                            Patrocinado VIP
                          </span>

                          {currentVip.categories?.name && (
                            <span className="rounded-md bg-white/75 px-2.5 py-1 text-xs font-semibold text-primary backdrop-blur-xs">
                              {currentVip.categories.name}
                            </span>
                          )}

                          {currentVip.neighborhood && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-white/65 px-2 py-1 text-xs font-medium text-slate-700 backdrop-blur-xs">
                              <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
                              {currentVip.neighborhood}
                            </span>
                          )}
                        </div>

                        <h2 className="break-words text-xl font-bold tracking-tight text-slate-900 min-[400px]:text-2xl sm:text-3xl lg:text-[2.25rem] lg:leading-tight">
                          {currentVip.name}
                        </h2>

                        <p className="max-w-xl text-sm font-medium leading-relaxed text-slate-800 sm:text-base">
                          {currentVip.tagline ||
                            "Destaque oficial em Conselheiro Lafaiete com atendimento rápido, novidades e condições especiais para clientes do shopping."}
                        </p>

                        {currentVipPromo && (
                          <div className="inline-flex max-w-full flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl border border-amber-200/80 bg-amber-50/75 px-3.5 py-2 text-xs text-slate-800 backdrop-blur-xs sm:text-sm">
                            <Tag className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                            <span className="min-w-0 break-words font-semibold text-slate-900">
                              {currentVipPromo.title}
                            </span>
                            {currentVipPromo.price_cents != null && (
                              <span className="font-bold text-slate-900">
                                • {formatPrice(currentVipPromo.price_cents)}
                              </span>
                            )}
                            {currentVipDiscount !== null && currentVipDiscount > 0 && (
                              <span className="rounded-full bg-emerald-100/90 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                                -{currentVipDiscount}%
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col gap-3 min-[420px]:flex-row min-[420px]:flex-wrap min-[420px]:items-center">
                        <Link
                          to="/lojas/$slug"
                          params={{ slug: currentVip.slug }}
                          className="inline-flex items-center justify-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
                        >
                          <span>Visitar loja</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>

                        <a
                          href="#lojas"
                          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/80 bg-white/75 px-4 py-2.5 text-sm font-medium text-slate-800 backdrop-blur-xs transition hover:bg-white/95"
                        >
                          <span>Ver todas as lojas</span>
                        </a>
                      </div>
                    </div>

                    {/* Cartão de Ficha Rápida do Anunciante VIP */}
                    <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-white/75 bg-white/55 p-4 shadow-2xs backdrop-blur-xs sm:p-6">
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-100/90 text-amber-700">
                            <Crown className="h-5 w-5" aria-hidden="true" />
                          </div>
                          <span className="rounded-full bg-amber-100/90 px-3 py-1 text-xs font-bold text-amber-900">
                            Destaque Oficial
                          </span>
                        </div>

                        <p className="mt-5 break-words text-lg font-bold text-slate-900">
                          {currentVip.name}
                        </p>

                        <p className="mt-2 line-clamp-3 break-words text-sm font-medium leading-relaxed text-slate-700">
                          {currentVip.description ||
                            currentVip.tagline ||
                            "Comércio verificado em Conselheiro Lafaiete."}
                        </p>
                      </div>

                      <div className="mt-6 space-y-2 border-t border-slate-900/10 pt-4 text-xs font-medium text-slate-700">
                        {(currentVip.address || currentVip.neighborhood) && (
                          <div className="flex items-start gap-2">
                            <MapPin
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary"
                              aria-hidden="true"
                            />
                            <span className="min-w-0 break-words">
                              {[currentVip.address, currentVip.neighborhood]
                                .filter(Boolean)
                                .join(" — ")}
                            </span>
                          </div>
                        )}
                        {currentVip.hours && (
                          <div className="flex items-start gap-2">
                            <Clock
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500"
                              aria-hidden="true"
                            />
                            <span className="min-w-0 break-words">{currentVip.hours}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Indicadores de slides */}
                  {vips.length > 1 && (
                    <div className="flex flex-wrap items-center justify-center gap-2 border-t border-white/60 bg-white/50 px-4 py-3 backdrop-blur-xs">
                      {vips.map((vip, index) => {
                        const active = index === safeSlideIndex;
                        return (
                          <button
                            key={vip.id}
                            type="button"
                            onClick={() => setActiveSlide(index)}
                            aria-label={`Ver anúncio de ${vip.name}`}
                            aria-current={active ? "true" : "false"}
                            className={`h-2 rounded-full transition-all ${
                              active
                                ? "w-7 bg-slate-900"
                                : "w-2 bg-slate-400/70 hover:bg-slate-600"
                            }`}
                          />
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-between gap-5 rounded-3xl border border-white/75 bg-white/55 p-5 text-center backdrop-blur-xs sm:flex-row sm:gap-6 sm:p-8 sm:text-left">
                  <div className="flex min-w-0 flex-col items-center gap-4 sm:flex-row">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-100/90 text-amber-700">
                      <Crown className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-lg font-bold text-slate-900">
                        Espaço reservado para comércios VIP
                      </h2>
                      <p className="mt-1 max-w-xl text-sm font-medium text-slate-700">
                        Anúncios patrocinados aparecem em destaque logo abaixo da busca com acesso direto à vitrine da loja.
                      </p>
                    </div>
                  </div>
                  <a
                    href="#lojas"
                    className="inline-flex shrink-0 items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
                  >
                    <span>Explorar lojas</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* PROMOÇÕES EM DESTAQUE */}
        {featured.length > 0 && (
          <section id="promocoes" className="scroll-mt-20 py-10 sm:py-16">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <div className="mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
                <div className="min-w-0">
                  <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                    Ofertas da cidade
                  </span>
                  <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900 min-[400px]:text-2xl sm:text-3xl">
                    Promoções em destaque
                  </h2>
                </div>

                {promos.length > 3 && (
                  <a
                    href="#promocoes-todas"
                    className="inline-flex items-center gap-1 text-sm font-semibold text-slate-600 transition hover:text-slate-900"
                  >
                    <span>Ver todas</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
                {featured.map((listing) => (
                  <ListingCard key={listing.id} l={listing} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* CATEGORIAS */}
        {data.categories.length > 0 && (
          <section className="border-y border-slate-200/70 bg-white py-8 sm:py-12">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 sm:mb-5">
                <h2 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                  Explorar por categoria
                </h2>
                {cat && (
                  <button
                    type="button"
                    onClick={() => setCat(null)}
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    Mostrar todas as categorias
                  </button>
                )}
              </div>

              {/* Mobile: rolagem horizontal. Desktop: quebra em linhas. */}
              <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0 [&::-webkit-scrollbar]:hidden">
                <button
                  type="button"
                  onClick={() => setCat(null)}
                  className={`${categoryBtnBase} ${cat === null ? categoryBtnActive : categoryBtnIdle}`}
                >
                  Todas
                </button>

                {data.categories.map((category) => {
                  const isSelected = cat === category.id;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => setCat(isSelected ? null : category.id)}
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

        {/* LOJAS E SERVIÇOS */}
        <section id="lojas" className="scroll-mt-20 py-10 sm:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-6 flex flex-col justify-between gap-3 sm:mb-7 sm:flex-row sm:items-end">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <Store className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  <span>Diretório local</span>
                </div>
                <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900 min-[400px]:text-2xl sm:text-3xl">
                  Lojas e serviços em Lafaiete
                </h2>
              </div>

              <p className="text-sm text-slate-500">
                {stores.length} {stores.length === 1 ? "estabelecimento" : "estabelecimentos"}
              </p>
            </div>

            {stores.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
                {stores.map((store) => (
                  <StoreCard key={store.id} s={store} />
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-slate-200/80 bg-white px-5 py-12 text-center sm:px-6 sm:py-14">
                <p className="text-base font-semibold text-slate-900">
                  Nenhuma loja encontrada com os filtros atuais
                </p>
                <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
                  Tente buscar por outro termo, bairro ou categoria para ver mais opções em Conselheiro Lafaiete.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
                >
                  Limpar busca e filtros
                </button>
              </div>
            )}
          </div>
        </section>

        {/* MAIS PROMOÇÕES */}
        {promos.length > 3 && (
          <section
            id="promocoes-todas"
            className="scroll-mt-20 border-t border-slate-200/70 bg-white py-10 sm:py-16"
          >
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <div className="mb-6">
                <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Oportunidades
                </span>
                <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900 min-[400px]:text-2xl sm:text-3xl">
                  Mais promoções disponíveis
                </h2>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
                {promos.slice(3).map((listing) => (
                  <ListingCard key={listing.id} l={listing} />
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}