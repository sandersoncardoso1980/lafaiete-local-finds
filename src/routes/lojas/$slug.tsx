import { createFileRoute, Link, notFound, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { storeQuery } from "@/lib/mall";
import { SiteHeader } from "@/components/SiteHeader";
import { ListingCard } from "@/components/ListingCard";

export const Route = createFileRoute("/lojas/$slug")({
  loader: async ({ context, params }) => {
    const store = await context.queryClient.ensureQueryData(storeQuery(params.slug));
    if (!store) throw notFound();
    return { name: store.name, tagline: store.tagline };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.name} — Lafaiete Shopping Virtual` },
          { name: "description", content: loaderData.tagline },
          { property: "og:title", content: loaderData.name },
          { property: "og:description", content: loaderData.tagline },
          { property: "og:type", content: "website" },
          { name: "twitter:card", content: "summary" },
        ]
      : [{ title: "Loja — Lafaiete Shopping Virtual" }, { name: "robots", content: "noindex" }],
  }),
  component: StorePage,
  notFoundComponent: () => (
    <div className="min-h-screen"><SiteHeader /><div className="p-12 text-center"><h1 className="font-display text-3xl">Loja não encontrada</h1><Link to="/" className="mt-4 inline-block text-primary underline">Voltar ao início</Link></div></div>
  ),
  errorComponent: ({ reset }: ErrorComponentProps) => {
    const router = useRouter();
    return <div className="p-12 text-center"><p>Não foi possível carregar a loja.</p><button className="mt-4 text-primary underline" onClick={() => { router.invalidate(); reset(); }}>Tentar novamente</button></div>;
  },
});

function StorePage() {
  const { slug } = Route.useParams();
  const { data: s } = useSuspenseQuery(storeQuery(slug));
  if (!s) return null;
  const groups = [["promocao", "Promoções"], ["produto", "Produtos"], ["servico", "Serviços"]] as const;
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <section className="bg-hero">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">← Todas as lojas</Link>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="text-xs uppercase tracking-widest text-muted-foreground">{s.categories?.name}</span>
            {s.is_vip && <span className="rounded-full bg-gold px-2 py-0.5 text-xs font-bold text-gold-foreground">VIP</span>}
          </div>
          <h1 className="font-display text-4xl text-foreground md:text-5xl">{s.name}</h1>
          <p className="mt-2 text-lg text-muted-foreground">{s.description}</p>
          <div className="mt-6 grid gap-2 text-sm text-foreground sm:grid-cols-2">
            <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" /> {s.address} — {s.neighborhood}</p>
            <p className="flex items-center gap-2"><Clock className="h-4 w-4 text-primary" /> {s.hours}</p>
            <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-primary" /> {s.phone}</p>
          </div>
          {s.whatsapp && <a href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 font-medium text-primary-foreground hover:opacity-90"><MessageCircle className="h-4 w-4" /> Falar no WhatsApp</a>}
        </div>
      </section>
      <main className="mx-auto max-w-6xl space-y-12 px-4 py-12">
        {groups.map(([k, label]) => {
          const items = s.listings.filter((l) => l.kind === k);
          if (!items.length) return null;
          return (
            <section key={k}>
              <h2 className="mb-4 font-display text-2xl text-foreground">{label}</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{items.map((l) => <ListingCard key={l.id} l={l} />)}</div>
            </section>
          );
        })}
      </main>
    </div>
  );
}
