import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, MapPin, Pause, Play, Tag } from "lucide-react";
import { cn } from "@/lib/utils";
import { gemIndex } from "@/lib/mall";
import { GemArt } from "@/components/GemArt";
import { VipBadge } from "@/components/StoreMark";

export type BannerOffer = {
  title: string;
  price: string | null;
  old: string | null;
  off: number | null;
};

export type BannerSlide = {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  neighborhood: string | null;
  category: string | null;
  offer: BannerOffer | null;
};

const SLIDE_SECONDS = 6;

function OfferCard({ offer, className }: { offer: BannerOffer; className?: string }) {
  return (
    <div className={cn("rounded-2xl bg-white p-4 text-foreground shadow-lift", className)}>
      <p className="flex items-center gap-1.5 text-sm font-medium text-promo">
        <Tag className="h-4 w-4" aria-hidden="true" />
        {offer.off !== null ? `Promoção, ${offer.off}% de desconto` : "Promoção"}
      </p>
      <p className="mt-1 font-semibold leading-snug">{offer.title}</p>
      <div className="mt-2 flex items-baseline gap-2">
        {offer.price && (
          <span className="font-display text-2xl font-semibold leading-none text-primary">
            {offer.price}
          </span>
        )}
        {offer.old && (
          <span className="text-sm text-muted-foreground line-through">{offer.old}</span>
        )}
      </div>
    </div>
  );
}

const slideBase =
  "relative flex h-full min-h-[28rem] flex-col justify-center overflow-hidden px-6 pb-24 pt-10 text-white sm:px-10 md:px-14 md:pb-20";

function StoreSlide({ s }: { s: BannerSlide }) {
  return (
    <div className={slideBase} style={{ background: `var(--gem-${gemIndex(s.slug)})` }}>
      <GemArt className="pointer-events-none absolute -right-14 -top-6 h-60 w-60 text-white md:hidden" />
      <div className="relative grid gap-8 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] md:items-center md:gap-12">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            {s.category && (
              <span className="rounded-full bg-white/15 px-3 py-1 text-sm font-medium">
                {s.category}
              </span>
            )}
            <VipBadge className="px-3 py-1 text-sm" />
          </div>
          <h2 className="mt-5 max-w-[14ch] text-4xl font-semibold leading-[1.02] sm:text-5xl lg:text-6xl">
            {s.name}
          </h2>
          {s.tagline && (
            <p className="mt-4 max-w-md text-lg leading-relaxed text-white/85">{s.tagline}</p>
          )}
          {s.neighborhood && (
            <p className="mt-4 flex items-center gap-1.5 text-white/80">
              <MapPin className="h-4 w-4" aria-hidden="true" /> {s.neighborhood}
            </p>
          )}
          {s.offer && <OfferCard offer={s.offer} className="mt-6 max-w-xs md:hidden" />}
          <Link
            to="/lojas/$slug"
            params={{ slug: s.slug }}
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-semibold text-foreground transition-colors hover:bg-white/90"
          >
            Ver loja <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="relative hidden md:block">
          <div className="relative mx-auto aspect-square w-full max-w-[21rem]">
            <GemArt className="h-full w-full text-white" />
            <span
              aria-hidden="true"
              className="absolute inset-0 grid place-items-center font-display text-8xl font-semibold"
            >
              {s.name.trim().charAt(0).toUpperCase()}
            </span>
            {s.offer && <OfferCard offer={s.offer} className="absolute -bottom-3 -left-6 w-64" />}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Last slide: an open ad slot that invites new advertisers. */
function AdSlot() {
  return (
    <div className={cn(slideBase, "bg-ink")}>
      <GemArt className="pointer-events-none absolute -right-14 -top-6 h-60 w-60 text-gold md:hidden" />
      <div className="relative grid gap-8 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] md:items-center md:gap-12">
        <div>
          <h2 className="max-w-[16ch] text-4xl font-semibold leading-[1.02] sm:text-5xl lg:text-6xl">
            Seu comércio em destaque aqui.
          </h2>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-white/75">
            Anunciantes VIP aparecem neste banner, na página inicial de Conselheiro Lafaiete.
          </p>
          <a
            href="#anuncie"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 font-semibold text-gold-foreground transition-opacity hover:opacity-90"
          >
            Anuncie sua loja <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
        <div className="relative hidden md:block">
          <div className="relative mx-auto aspect-square w-full max-w-[21rem]">
            <GemArt className="h-full w-full text-gold" />
            <span
              aria-hidden="true"
              className="absolute inset-0 grid place-items-center font-display text-6xl font-semibold text-gold"
            >
              VIP
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function VipBanner({ slides }: { slides: BannerSlide[] }) {
  const total = slides.length + 1; // the last slide is the open ad slot
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [hovered, setHovered] = useState(false);
  const startX = useRef<number | null>(null);

  useEffect(() => {
    setPlaying(total > 1 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, [total]);

  const go = (delta: number) => setIndex((i) => (i + delta + total) % total);
  const paused = hovered;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Anúncios de comércios VIP"
      className="relative overflow-hidden rounded-[2rem] shadow-lift"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(-1);
        if (e.key === "ArrowRight") go(1);
      }}
    >
      <div
        className="touch-pan-y"
        onPointerDown={(e) => {
          startX.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (startX.current === null) return;
          const dx = e.clientX - startX.current;
          startX.current = null;
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        }}
      >
        <div
          className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {slides.map((s, i) => (
            <div
              key={s.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} de ${total}`}
              inert={i !== index}
              className="w-full shrink-0"
            >
              <StoreSlide s={s} />
            </div>
          ))}
          <div
            role="group"
            aria-roledescription="slide"
            aria-label={`${total} de ${total}`}
            inert={index !== total - 1}
            className="w-full shrink-0"
          >
            <AdSlot />
          </div>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 px-6 pb-6 sm:px-10 md:px-14">
        <div className="flex items-center">
          {Array.from({ length: total }, (_, i) => {
            const active = i === index;
            return (
              <button
                key={i}
                type="button"
                aria-label={`Ir para o anúncio ${i + 1}`}
                aria-current={active}
                onClick={() => setIndex(i)}
                className="flex h-8 items-center px-1"
              >
                <span
                  className={cn(
                    "relative block h-1.5 overflow-hidden rounded-full bg-white/35 transition-all duration-500",
                    active ? "w-12" : "w-2",
                  )}
                >
                  {active && (
                    <span
                      key={`${index}-${playing}`}
                      className={cn(
                        "absolute inset-0 origin-left rounded-full bg-white",
                        playing && "animate-[banner-progress_linear_forwards]",
                      )}
                      style={{
                        animationDuration: `${SLIDE_SECONDS}s`,
                        animationPlayState: paused ? "paused" : "running",
                      }}
                      onAnimationEnd={() => go(1)}
                    />
                  )}
                </span>
              </button>
            );
          })}
        </div>
        <div className="flex gap-2">
          {[
            { label: "Anterior", onClick: () => go(-1), icon: <ChevronLeft className="h-5 w-5" /> },
            {
              label: playing ? "Pausar anúncios" : "Reproduzir anúncios",
              onClick: () => setPlaying((p) => !p),
              icon: playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />,
            },
            { label: "Próximo", onClick: () => go(1), icon: <ChevronRight className="h-5 w-5" /> },
          ].map((b) => (
            <button
              key={b.label}
              type="button"
              aria-label={b.label}
              onClick={b.onClick}
              className="grid h-11 w-11 place-items-center rounded-full bg-white/15 text-white backdrop-blur-sm transition-colors hover:bg-white/25"
            >
              {b.icon}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
