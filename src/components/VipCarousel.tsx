import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, MapPin, Pause, Play } from "lucide-react";
import { VipBadge } from "@/components/StoreMark";
import { gemIndex } from "@/lib/mall";

type Vip = {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  neighborhood: string | null;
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
    "grid h-11 w-11 place-items-center rounded-full border bg-card transition-colors hover:bg-accent";

  return (
    <section id="destaques" aria-label="Anunciantes VIP">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-semibold md:text-4xl">Destaques da cidade</h2>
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
            className={`group relative min-h-72 flex-col justify-between overflow-hidden rounded-[1.75rem] p-6 text-white transition-shadow hover:shadow-lift ${i > 0 ? "hidden md:flex" : "flex"}`}
            style={{ background: `var(--gem-${gemIndex(s.slug)})` }}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-12 right-2 select-none font-display text-[13rem] font-semibold leading-none text-white/10"
            >
              {s.name.trim().charAt(0).toUpperCase()}
            </span>
            <div className="relative flex items-start justify-between gap-3">
              {s.categories?.name ? (
                <span className="rounded-full bg-white/15 px-3 py-1 text-sm font-medium">
                  {s.categories.name}
                </span>
              ) : (
                <span />
              )}
              <VipBadge />
            </div>
            <div className="relative">
              <h3 className="text-3xl font-semibold leading-tight">{s.name}</h3>
              {s.tagline && <p className="mt-1.5 max-w-[26ch] text-white/85">{s.tagline}</p>}
              <div className="mt-5 flex items-center justify-between gap-3">
                {s.neighborhood ? (
                  <p className="flex items-center gap-1.5 text-sm text-white/80">
                    <MapPin className="h-4 w-4" aria-hidden="true" /> {s.neighborhood}
                  </p>
                ) : (
                  <span />
                )}
                <span
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-foreground"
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
        <div className="mt-3 flex justify-center">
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
