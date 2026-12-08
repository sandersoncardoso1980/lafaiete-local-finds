import {
  createFileRoute,
  Link,
  notFound,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ChevronLeft, Clock, MapPin, MessageCircle, Phone, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { storeQuery } from "@/lib/mall";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ListingCard } from "@/components/ListingCard";
import { StoreMark, VipBadge } from "@/components/StoreMark";
import { MerchantImage } from "@/components/MerchantImage";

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
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="text-3xl font-semibold">Loja não encontrada</h1>
        <p className="mt-2 text-muted-foreground">
          O endereço pode estar errado ou a loja saiu do ar.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          Ver todas as lojas
        </Link>
      </div>
    </div>
  ),
  errorComponent: StoreError,
});

function StoreError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="text-3xl font-semibold">Não foi possível carregar a loja</h1>
        <p className="mt-2 text-muted-foreground">Verifique sua conexão e tente de novo.</p>
        <button
          className="mt-6 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          onClick={() => {
            router.invalidate();
            reset();
          }}
        >
          Tentar novamente
        </button>
      </div>
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex gap-3.5">
      <span className="glass grid h-10 w-10 shrink-0 place-items-center rounded-full border text-primary">
        <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-sm text-muted-foreground">{label}</p>
        <div className="font-medium">{children}</div>
      </div>
    </div>
  );
}

function StorePage() {
  const { slug } = Route.useParams();
  const { data: s } = useSuspenseQuery(storeQuery(slug));
  if (!s) return null;
  const groups = [
    ["promocao", "Promoções"],
    ["produto", "Produtos"],
    ["servico", "Serviços"],
  ] as const;
  const address = [s.address, s.neighborhood].filter(Boolean).join(", ");
  const hasContact = Boolean(address || s.hours || s.phone || s.whatsapp);
  const sections = groups
    .map(([k, label]) => ({ k, label, items: s.listings.filter((l) => l.kind === k) }))
    .filter((g) => g.items.length > 0);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 pt-4 sm:pt-6">
        <Link
          to="/"
          className="mb-4 inline-flex items-center gap-1 rounded-full py-1.5 pl-2 pr-3.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Todas as lojas
        </Link>

        {s.cover_path && (
          <MerchantImage
            path={s.cover_path}
            alt={`Foto de ${s.name}`}
            className="mb-6 aspect-[16/7] w-full rounded-3xl shadow-soft"
          />
        )}
        <section className="hero-gradient glass rounded-[2rem] border p-6 sm:p-10 lg:grid lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start lg:gap-12">
          <div>
            {s.logo_path ? (
              <MerchantImage
                path={s.logo_path}
                alt={s.name}
                className="h-20 w-20 rounded-3xl shadow-lift"
              />
            ) : s.cover_path ? (
              <MerchantImage
                path={s.cover_path}
                alt={s.name}
                className="h-20 w-20 rounded-3xl shadow-lift"
              />
            ) : (
              <StoreMark
                name={s.name}
                seed={s.slug}
                className="h-20 w-20 rounded-3xl text-4xl shadow-lift"
              />
            )}
            <div className="mt-6 flex flex-wrap items-center gap-2">
              {s.categories?.name && (
                <span className="glass rounded-full border px-3 py-1 text-sm font-medium text-secondary-foreground">
                  {s.categories.name}
                </span>
              )}
              {s.is_vip && <VipBadge className="px-3 py-1 text-sm" />}
            </div>
            <h1 className="mt-4 font-display text-4xl font-bold leading-[1.05] tracking-tight md:text-6xl">
              {s.name}
            </h1>
            {s.description && (
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted-foreground">
                {s.description}
              </p>
            )}
          </div>

          {hasContact && (
            <div className="glass-strong mt-8 space-y-5 rounded-3xl border p-6 lg:sticky lg:top-24 lg:mt-0">
              {address && (
                <InfoRow icon={MapPin} label="Endereço">
                  {address}
                </InfoRow>
              )}
              {s.hours && (
                <InfoRow icon={Clock} label="Horário">
                  {s.hours}
                </InfoRow>
              )}
              {s.phone && (
                <InfoRow icon={Phone} label="Telefone">
                  <a href={`tel:${s.phone.replace(/[^\d+]/g, "")}`} className="hover:text-primary">
                    {s.phone}
                  </a>
                </InfoRow>
              )}
              {s.whatsapp && (
                <a
                  href={`https://wa.me/${s.whatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground shadow-glow transition-colors hover:bg-primary/90"
                >
                  <MessageCircle className="h-5 w-5" aria-hidden="true" /> Falar no WhatsApp
                </a>
              )}
            </div>
          )}
        </section>

        <div className="space-y-14 py-14 md:py-20">
          {sections.map(({ k, label, items }) => (
            <section key={k} aria-labelledby={`grupo-${k}`}>
              <div className="mb-5 flex items-center gap-3">
                <h2 id={`grupo-${k}`} className="font-display text-2xl font-bold md:text-3xl">
                  {label}
                </h2>
                <span className="rounded-full bg-secondary px-2.5 py-0.5 text-sm font-medium text-secondary-foreground">
                  {items.length}
                </span>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((l) => (
                  <ListingCard key={l.id} l={l} />
                ))}
              </div>
            </section>
          ))}
          {sections.length === 0 && (
            <p className="glass rounded-3xl border border-dashed p-10 text-center text-muted-foreground">
              Esta loja ainda não publicou produtos, serviços ou promoções.
            </p>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
