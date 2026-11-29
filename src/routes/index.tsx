import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { MapPin, Megaphone } from "lucide-react";
import { homeQuery } from "@/lib/mall";
import { SiteHeader } from "@/components/SiteHeader";
import { VipCarousel } from "@/components/VipCarousel";
import { ListingCard } from "@/components/ListingCard";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Lafaiete Shopping Virtual — lojas, promoções e serviços" },
      { name: "description", content: "O shopping virtual de Conselheiro Lafaiete: encontre lojas, produtos, serviços e promoções da cidade." },
      { property: "og:title", content: "Lafaiete Shopping Virtual" },
      { property: "og:description", content: "Lojas, produtos, serviços e promoções de Conselheiro Lafaiete." },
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
  const vips = data.stores.filter((s) => s.is_vip);
  const promos = data.listings.filter((l) => l.kind === "promocao").slice(0, 8);
  const stores = data.stores.filter((s) => !cat || s.category_id === cat);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <section className="bg-hero">
        <div className="mx-auto max-w-6xl px-4 py-14 md:py-20">
          <p className="flex items-center gap-2 text-sm font-semibold text-primary"><MapPin className="h-4 w-4" /> Conselheiro Lafaiete · MG</p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl leading-tight text-foreground md:text-6xl">Tudo o que a cidade oferece, num só lugar.</h1>
          <p className="mt-4 max-w-xl text-lg text-muted-foreground">Lojas, produtos, serviços e promoções do comércio local de Lafaiete.</p>
        </div>
      </section>

      <main className="mx-auto max-w-6xl space-y-20 px-4 py-12">
        <VipCarousel stores={vips} />

        <section id="promocoes">
          <h2 className="mb-5 font-display text-3xl text-foreground">Promoções da semana</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{promos.map((l) => <ListingCard key={l.id} l={l} />)}</div>
        </section>

        <section id="lojas">
          <h2 className="mb-5 font-display text-3xl text-foreground">Lojas e prestadores</h2>
          <div className="mb-6 flex flex-wrap gap-2">
            <button type="button" onClick={() => setCat(null)} className={`rounded-full border px-4 py-1.5 text-sm ${!cat ? "bg-primary text-primary-foreground" : "bg-card hover:bg-accent"}`}>Todas</button>
            {data.categories.map((c) => (
              <button key={c.id} type="button" onClick={() => setCat(c.id)} className={`rounded-full border px-4 py-1.5 text-sm ${cat === c.id ? "bg-primary text-primary-foreground" : "bg-card hover:bg-accent"}`}>{c.name}</button>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {stores.map((s) => (
              <Link key={s.id} to="/lojas/$slug" params={{ slug: s.slug }} className="rounded-xl border bg-card p-5 transition-shadow hover:shadow-elegant">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs uppercase tracking-widest text-muted-foreground">{s.categories?.name}</span>
                  {s.is_vip && <span className="rounded-full bg-gold px-2 py-0.5 text-xs font-bold text-gold-foreground">VIP</span>}
                </div>
                <h3 className="mt-2 font-display text-xl text-card-foreground">{s.name}</h3>
                <p className="text-sm text-muted-foreground">{s.tagline}</p>
                <p className="mt-3 flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="h-4 w-4" /> {s.neighborhood}</p>
              </Link>
            ))}
          </div>
        </section>

        <section id="anuncie" className="rounded-2xl bg-primary p-8 text-primary-foreground md:p-12">
          <Megaphone className="h-8 w-8" />
          <h2 className="mt-3 font-display text-3xl">Anuncie sua loja</h2>
          <p className="mt-2 max-w-xl opacity-90">Divulgue produtos, serviços e promoções para toda Conselheiro Lafaiete. Seja VIP e apareça em destaque na página inicial.</p>
        </section>
      </main>
      <footer className="border-t py-8 text-center text-sm text-muted-foreground">© Lafaiete Shopping Virtual · Conselheiro Lafaiete, MG</footer>
    </div>
  );
}
