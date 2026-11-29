import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Crown, MapPin, Pause, Play } from "lucide-react";

type Vip = { id: string; name: string; slug: string; tagline: string; neighborhood: string; categories: { name: string } | null };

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
  const go = (d: number) => { setPlaying(false); setIndex((i) => (i + d + n) % n); };
  const visible = [0, 1, 2].map((o) => stores[(index + o) % n]!).slice(0, Math.min(3, n));

  return (
    <section aria-label="Anunciantes VIP" className="relative">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-gold"><Crown className="h-4 w-4" /> Anunciantes VIP</p>
          <h2 className="font-display text-3xl text-foreground md:text-4xl">Destaques da cidade</h2>
        </div>
        <div className="flex shrink-0 gap-2">
          <button type="button" onClick={() => go(-1)} aria-label="Anterior" className="rounded-full border bg-card p-2 hover:bg-accent"><ChevronLeft className="h-5 w-5" /></button>
          <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pausar destaques" : "Reproduzir destaques"} className="rounded-full border bg-card p-2 hover:bg-accent">{playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}</button>
          <button type="button" onClick={() => go(1)} aria-label="Próximo" className="rounded-full border bg-card p-2 hover:bg-accent"><ChevronRight className="h-5 w-5" /></button>
        </div>
      </div>
      <div className="grid gap-5 md:grid-cols-3">
        {visible.map((s, i) => (
          <Link key={s.id} to="/lojas/$slug" params={{ slug: s.slug }}
            className={`group relative flex min-h-64 flex-col justify-end overflow-hidden rounded-2xl p-6 text-primary-foreground shadow-elegant transition-transform hover:-translate-y-1 ${i > 0 ? "hidden md:flex" : "flex"}`}
            style={{ background: `var(--vip-${((index + i) % 5) + 1})` }}>
            <span className="absolute right-4 top-4 rounded-full bg-gold px-3 py-1 text-xs font-bold text-gold-foreground">VIP</span>
            <span className="absolute -right-6 -top-10 font-display text-[10rem] leading-none opacity-15">{s.name.charAt(0)}</span>
            <p className="text-xs uppercase tracking-widest opacity-80">{s.categories?.name}</p>
            <h3 className="font-display text-2xl">{s.name}</h3>
            <p className="mt-1 opacity-90">{s.tagline}</p>
            <p className="mt-3 flex items-center gap-1 text-sm opacity-80"><MapPin className="h-4 w-4" /> {s.neighborhood}</p>
          </Link>
        ))}
      </div>
      <div className="mt-4 flex justify-center gap-2">
        {stores.map((s, i) => (
          <button key={s.id} type="button" aria-label={`Ir para ${s.name}`} onClick={() => { setPlaying(false); setIndex(i); }}
            className={`h-2 rounded-full transition-all ${i === index ? "w-6 bg-primary" : "w-2 bg-border"}`} />
        ))}
      </div>
    </section>
  );
}
