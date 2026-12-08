import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Crown, MapPin, Pause, Play } from "lucide-react";
import { MerchantImage } from "@/components/MerchantImage";
import { VipBadge } from "@/components/StoreMark";
import { gemIndex } from "@/lib/mall";

type Vip = {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  neighborhood: string | null;
  cover_path?: string | null;
  categories: { name: string } | null;
};

export function VipCarousel({ stores }: { stores: Vip[] }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const n = stores.length;

  useEffect(() => {
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  useEffect(() => {
    if (!playing || n < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % n), 5000);
    return () => clearInterval(id);
  }, [playing, n]);

  if (n === 0) return null;
  const go = (d: number) => {
    setPlaying(false);
    setIndex((i) => (i + d + n) % n);
  };
  const visible = [0, 1, 2].map((o) => stores[(index + o) % n]!).slice(0, Math.min(3, n));
  const control =
    "glass grid h-10 w-10 place-items-center rounded-full border transition-colors hover:bg-white/50 hover:text-primary sm:h-11 sm:w-11";

  return (
    <section id="destaques" aria-label="Anunciantes VIP" className="scroll-mt-20">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div className="min-w-0">
          <span className="eyebrow">
            <Crown className="h-3.5 w-3.5" aria-hidden="true" /> Destaques VIP
          </span>
          <h2 className="mt-2 text-2xl font-bold sm:text-3xl md:text-4xl">Destaques da cidade</h2>
          <p className="mt-1.5 text-muted-foreground">Lojas e prestadores com destaque VIP.</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button type="button" onClick={() => go(-1)} aria-label="Anterior" className={control}>
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pausar destaques" : "Reproduzir destaques"}
            className={control}
          >
            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <button type="button" onClick={() => go(1)} aria-label="Próximo" className={control}>
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {visible.map((s, i) => (
          <Link
            key={s.id}
            to="/lojas/$slug"
            params={{ slug: s.slug }}
            className={`group relative min-h-64 min-w-0 flex-col justify-between overflow-hidden rounded-[1.75rem] p-5 text-white ring-1 ring-white/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-lift sm:min-h-72 sm:p-6 ${i > 0 ? "hidden md:flex" : "flex"}`}
            style={{ background: `var(--gem-${gemIndex(s.slug)})` }}
          >
            {s.cover_path ? (
              <>
                <MerchantImage
                  path={s.cover_path}
                  alt={s.name}
                  className="absolute inset-0 h-full w-full rounded-none"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-black/25 to-black/80"
                />
              </>
            ) : (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-12 right-2 select-none font-display text-[10rem] font-semibold leading-none text-white/10 sm:text-[13rem]"
              >
                {s.name.trim().charAt(0).toUpperCase()}
              </span>
            )}
            <div className="relative flex items-start justify-between gap-3">
              {s.categories?.name ? (
                <span className="glass-ink min-w-0 break-words rounded-full border px-3 py-1 text-sm font-medium text-white">
                  {s.categories.name}
                </span>
              ) : (
                <span />
              )}
              <VipBadge className="shrink-0" />
            </div>
            <div className="glass-ink relative min-w-0 rounded-2xl border p-4">
              <h3 className="break-words text-2xl font-semibold leading-tight text-white drop-shadow-sm sm:text-3xl">
                {s.name}
              </h3>
              {s.tagline && <p className="mt-1.5 max-w-[26ch] text-white/90">{s.tagline}</p>}
              <div className="mt-5 flex items-center justify-between gap-3">
                {s.neighborhood ? (
                  <p className="flex min-w-0 items-center gap-1.5 text-sm text-white/80">
                    <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="min-w-0 break-words">{s.neighborhood}</span>
                  </p>
                ) : (
                  <span />
                )}
                <span
                  className="glass-strong grid h-10 w-10 shrink-0 place-items-center rounded-full border text-foreground transition-transform duration-300 group-hover:scale-110 group-hover:rotate-45"
                  aria-hidden="true"
                >
                  <ArrowUpRight className="h-5 w-5" />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {n > 1 && (
        <div className="mt-3 flex flex-wrap justify-center">
          {stores.map((s, i) => (
            <button
              key={s.id}
              type="button"
              aria-label={`Ir para ${s.name}`}
              aria-current={i === index}
              onClick={() => {
                setPlaying(false);
                setIndex(i);
              }}
              className="group p-1.5"
            >
              <span
                className={`block h-2 rounded-full transition-all ${i === index ? "w-6 bg-primary" : "w-2 bg-border group-hover:bg-muted-foreground/50"}`}
              />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
